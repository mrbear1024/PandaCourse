import crypto from "crypto";
import { AppError } from "@/lib/errors";

const DEFAULT_API_BASE = "https://api.mch.weixin.qq.com";

type WechatConfig = {
  mchId: string;
  appId: string;
  apiBase: string;
  serialNo: string;
  privateKey: string;
  notifyUrl: string;
  apiV3Key?: string;
  platformCert?: string;
};

type CreateWechatPaymentInput = {
  outTradeNo: string;
  amountInCents: number;
  description: string;
  clientIp: string;
};

type WechatPaymentResponse = {
  h5Url: string;
  prepayId: string;
};

type WechatQueryResult = {
  tradeState: string;
  transactionId?: string;
};

function getWechatConfig(): WechatConfig {
  const mchId = process.env.WECHAT_PAY_MCH_ID;
  const appId = process.env.WECHAT_PAY_APP_ID;
  const serialNo = process.env.WECHAT_PAY_SERIAL_NO;
  const notifyUrl = process.env.WECHAT_PAY_NOTIFY_URL;
  const privateKeyRaw = process.env.WECHAT_PAY_PRIVATE_KEY;
  if (!mchId || !appId || !serialNo || !privateKeyRaw || !notifyUrl) {
    throw new AppError(
      "WECHAT_CONFIG_MISSING",
      "微信支付未正确配置，请检查环境变量。",
      500,
    );
  }
  const apiBase = process.env.WECHAT_PAY_API_BASE ?? DEFAULT_API_BASE;
  const privateKey = privateKeyRaw.replace(/\\n/g, "\n");
  const apiV3Key = process.env.WECHAT_PAY_API_V3_KEY;
  const platformCertRaw = process.env.WECHAT_PAY_PLATFORM_CERT;
  return {
    mchId,
    appId,
    apiBase,
    serialNo,
    privateKey,
    notifyUrl,
    apiV3Key,
    platformCert: platformCertRaw ? platformCertRaw.replace(/\\n/g, "\n") : undefined,
  };
}

function buildSignatureMessage(
  method: string,
  canonicalUrl: string,
  timestamp: string,
  nonceStr: string,
  body: string,
) {
  return `${method}\n${canonicalUrl}\n${timestamp}\n${nonceStr}\n${body}\n`;
}

function buildAuthorizationHeader(
  method: string,
  url: URL,
  body: string,
  config: WechatConfig,
) {
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const nonceStr = crypto.randomBytes(16).toString("hex");
  const canonicalUrl = `${url.pathname}${url.search}`;
  const message = buildSignatureMessage(method, canonicalUrl, timestamp, nonceStr, body);
  const signature = crypto
    .createSign("RSA-SHA256")
    .update(message)
    .sign(config.privateKey, "base64");

  return `WECHATPAY2-SHA256-RSA2048 mchid="${config.mchId}",nonce_str="${nonceStr}",signature="${signature}",timestamp="${timestamp}",serial_no="${config.serialNo}"`;
}

async function wechatRequest<T>(
  method: "GET" | "POST",
  path: string,
  body: Record<string, unknown> | null,
  config: WechatConfig,
): Promise<T> {
  const requestBody = body ? JSON.stringify(body) : "";
  const url = new URL(path, config.apiBase);
  const headers: Record<string, string> = {
    Accept: "application/json",
    "User-Agent": "Pandacourse-WechatPay-Client",
  };

  if (method === "POST") {
    headers["Content-Type"] = "application/json; charset=utf-8";
  }

  headers.Authorization = buildAuthorizationHeader(
    method,
    url,
    requestBody,
    config,
  );

  const response = await fetch(url.toString(), {
    method,
    headers,
    body: method === "POST" ? requestBody : undefined,
  });

  const text = await response.text();
  const data = text ? (JSON.parse(text) as any) : {};

  if (!response.ok) {
    const errorCode = data?.code ?? "WECHAT_PAY_ERROR";
    const errorMessage =
      data?.message ??
      data?.detail?.message ??
      `微信支付接口调用失败（HTTP ${response.status}）`;
    throw new AppError(errorCode, errorMessage, response.status);
  }

  return data as T;
}

export async function createWechatH5Payment(
  params: CreateWechatPaymentInput,
): Promise<WechatPaymentResponse> {
  const config = getWechatConfig();

  const payload = {
    appid: config.appId,
    mchid: config.mchId,
    description: params.description.slice(0, 127),
    out_trade_no: params.outTradeNo,
    notify_url: config.notifyUrl,
    amount: {
      total: params.amountInCents,
      currency: "CNY",
    },
    scene_info: {
      payer_client_ip: params.clientIp || "127.0.0.1",
      h5_info: {
        type: "Wap",
      },
    },
  };

  const result = await wechatRequest<{
    h5_url: string;
    prepay_id: string;
  }>("POST", "/v3/pay/transactions/h5", payload, config);

  return {
    h5Url: result.h5_url,
    prepayId: result.prepay_id,
  };
}

export async function queryWechatPayment(
  outTradeNo: string,
): Promise<WechatQueryResult> {
  const config = getWechatConfig();
  const path = `/v3/pay/transactions/out-trade-no/${encodeURIComponent(
    outTradeNo,
  )}?mchid=${encodeURIComponent(config.mchId)}`;
  const result = await wechatRequest<{
    trade_state: string;
    transaction_id?: string;
  }>("GET", path, null, config);

  return {
    tradeState: result.trade_state,
    transactionId: result.transaction_id,
  };
}

export function verifyWechatSignature(
  headers: Headers,
  body: string,
): boolean {
  const config = getWechatConfig();
  if (!config.platformCert) {
    // 未配置平台证书则跳过验签（不推荐）
    return true;
  }
  const signature = headers.get("wechatpay-signature");
  const timestamp = headers.get("wechatpay-timestamp");
  const nonce = headers.get("wechatpay-nonce");
  const serial = headers.get("wechatpay-serial");
  if (!signature || !timestamp || !nonce || !serial) {
    return false;
  }
  const verify = crypto.createVerify("RSA-SHA256");
  verify.update(`${timestamp}\n${nonce}\n${body}\n`);
  verify.end();
  return verify.verify(config.platformCert, signature, "base64");
}

export function decryptWechatResource(resource: {
  ciphertext: string;
  nonce: string;
  associated_data?: string;
}): Record<string, unknown> {
  const config = getWechatConfig();
  if (!config.apiV3Key) {
    throw new AppError(
      "WECHAT_API_V3_KEY_MISSING",
      "未配置 WECHAT_PAY_API_V3_KEY，无法解密微信支付回调数据。",
      500,
    );
  }
  const key = Buffer.from(config.apiV3Key, "utf8");
  const nonce = Buffer.from(resource.nonce, "utf8");
  const cipherBuffer = Buffer.from(resource.ciphertext, "base64");
  const authTag = cipherBuffer.subarray(cipherBuffer.length - 16);
  const data = cipherBuffer.subarray(0, cipherBuffer.length - 16);
  const decipher = crypto.createDecipheriv("aes-256-gcm", key, nonce);
  if (resource.associated_data) {
    decipher.setAAD(Buffer.from(resource.associated_data, "utf8"));
  }
  decipher.setAuthTag(authTag);
  const decoded = Buffer.concat([decipher.update(data), decipher.final()]);
  return JSON.parse(decoded.toString("utf8"));
}
