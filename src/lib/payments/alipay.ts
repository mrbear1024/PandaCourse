import crypto from "crypto";
import { AppError } from "@/lib/errors";

type AlipayConfig = {
  appId: string;
  publicKey?: string | null;
  privateKey: string;
  privateKeyObject: crypto.KeyObject;
  signType: "RSA" | "RSA2";
  gateway: string;
  returnUrl: string;
  notifyUrl?: string;
};

let cachedConfig: AlipayConfig | null = null;

function wrapPem(body: string, label: string) {
  const chunked = body.match(/.{1,64}/g)?.join("\n") ?? body;
  return `-----BEGIN ${label}-----\n${chunked}\n-----END ${label}-----`;
}

function tryImportKey(pem: string, type: "PUBLIC" | "PRIVATE") {
  try {
    if (type === "PRIVATE") {
      crypto.createPrivateKey(pem);
    } else {
      crypto.createPublicKey(pem);
    }
    return true;
  } catch {
    return false;
  }
}

function normalizePem(key: string, type: "PUBLIC" | "PRIVATE"): string {
  const replaced = key.trim().replace(/\\n/g, "\n");
  const attemptLabels =
    type === "PRIVATE"
      ? ["PRIVATE KEY", "RSA PRIVATE KEY"]
      : ["PUBLIC KEY", "RSA PUBLIC KEY"];

  const candidates: string[] = [];

  if (replaced.includes("-----BEGIN")) {
    candidates.push(replaced);
    const body = replaced.replace(/-----.*?-----/g, "").replace(/\s+/g, "");
    console.log("body", body);
    for (const label of attemptLabels) {
      candidates.push(wrapPem(body, label));
    }
  } else {
    const cleaned = replaced.replace(/[^A-Za-z0-9+/=]/g, "");
    for (const label of attemptLabels) {
      candidates.push(wrapPem(cleaned, label));
    }
  }

  for (const candidate of candidates) {
    if (tryImportKey(candidate, type)) {
      return candidate;
    }
  }

  throw new AppError(
    "ALIPAY_KEY_INVALID",
    `提供的支付宝${type === "PRIVATE" ? "私钥" : "公钥"}格式无法解析，请确认粘贴了完整的 PEM。`,
    500,
  );
}

function resolveConfig(): AlipayConfig {
  if (cachedConfig) {
    return cachedConfig;
  }

  const appId = process.env.ALIPAY_APP_ID;
  const publicKeyRaw =
    process.env.ALIPAY_PUBLIC_KEY ??
    process.env.ALIPAY_PLATFORM_PUBLIC_KEY ??
    null;
  const signType =
    (process.env.ALIPAY_SIGN_TYPE as "RSA" | "RSA2" | undefined) ?? "RSA2";
  const privateKeyRaw =
    process.env.ALIPAY_PRIVATE_KEY ?? process.env.ALIPAY_MERCHANT_PRIVATE_KEY;
  const gateway = process.env.ALIPAY_GATEWAY ?? "https://openapi.alipaydev.com/gateway.do";
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const returnUrl = process.env.ALIPAY_RETURN_URL ?? `${appUrl}/checkout/alipay/return`;
  const notifyUrl = process.env.ALIPAY_NOTIFY_URL ?? `${appUrl}/api/payments/alipay/notify`;

  if (!appId || !privateKeyRaw) {
    throw new AppError(
      "ALIPAY_CONFIG_MISSING",
      "支付宝支付未正确配置，请检查 ALIPAY_APP_ID、ALIPAY_PRIVATE_KEY。",
      500,
    );
  }

  let normalizedPublic: string | null = null;
  if (publicKeyRaw) {
    try {
      normalizedPublic = normalizePem(publicKeyRaw, "PUBLIC");
    } catch (error) {
      console.warn("[alipay] 公钥格式解析失败，将跳过验签：", error);
    }
  }

  console.log("normalizedPublic", normalizedPublic);
  const normalizedPrivate = normalizePem(privateKeyRaw, "PRIVATE");
  console.log("normalizedPrivate", normalizedPrivate);
  const privateKeyObject = crypto.createPrivateKey({
    key: normalizedPrivate,
    format: "pem",
  });

  cachedConfig = {
    appId,
    publicKey: normalizedPublic,
    privateKey: normalizedPrivate,
    privateKeyObject,
    signType,
    gateway,
    returnUrl,
    notifyUrl,
  };

  return cachedConfig;
}

export function getAlipayConfig() {
  return resolveConfig();
}

export type AlipayNotifyParams = Record<string, string>;

export function buildAlipaySignContent(params: AlipayNotifyParams): string {
  return Object.keys(params)
    .filter((key) => key !== "sign" && key !== "sign_type" && params[key] !== "")
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");
}

export function verifyAlipaySignature(params: AlipayNotifyParams): boolean {
  const config = resolveConfig();
  if (!config.publicKey) {
    console.warn("[alipay] 未配置公钥，无法验证回调签名。");
    return false;
  }
  const sign = params.sign;
  const signType = (params.sign_type as "RSA" | "RSA2" | undefined) ?? config.signType;
  if (!sign) {
    return false;
  }
  const signContent = buildAlipaySignContent(params);
  const algorithm = signType === "RSA" ? "RSA-SHA1" : "RSA-SHA256";
  const verifier = crypto.createVerify(algorithm);
  verifier.update(signContent, "utf8");
  verifier.end();
  try {
    return verifier.verify(config.publicKey, sign, "base64");
  } catch (error) {
    console.error("[alipay] signature verify failed", error);
    return false;
  }
}

function entriesToParams(entries: Iterable<[string, string]>): AlipayNotifyParams {
  const record: Record<string, string> = {};
  for (const [key, value] of entries) {
    record[key] = value;
  }
  return record;
}

export function parseAlipayFormBody(body: string): AlipayNotifyParams {
  const params = new URLSearchParams(body);
  return entriesToParams(params.entries());
}

export function collectAlipaySearchParams(searchParams: URLSearchParams): AlipayNotifyParams {
  return entriesToParams(searchParams.entries());
}

export function isAlipayConfigured() {
  const hasPrivateKey = Boolean(
    process.env.ALIPAY_PRIVATE_KEY ?? process.env.ALIPAY_MERCHANT_PRIVATE_KEY,
  );
  return Boolean(process.env.ALIPAY_APP_ID && hasPrivateKey);
}

function formatTimestamp(date: Date) {
  const pad = (n: number) => n.toString().padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

type CreatePagePayInput = {
  outTradeNo: string;
  totalAmountInCents: number;
  subject: string;
  body?: string;
};

export function buildAlipayPagePayUrl(input: CreatePagePayInput): string {
  const config = resolveConfig();
  const totalAmount = (input.totalAmountInCents / 100).toFixed(2);
  const bizContent = JSON.stringify({
    out_trade_no: input.outTradeNo,
    total_amount: totalAmount,
    subject: input.subject.slice(0, 128),
    product_code: "FAST_INSTANT_TRADE_PAY",
    body: input.body?.slice(0, 512),
  });

  const baseParams: Record<string, string> = {
    app_id: config.appId,
    method: "alipay.trade.page.pay",
    format: "JSON",
    charset: "utf-8",
    sign_type: config.signType,
    timestamp: formatTimestamp(new Date()),
    version: "1.0",
    biz_content: bizContent,
    return_url: config.returnUrl,
  };

  if (config.notifyUrl) {
    baseParams.notify_url = config.notifyUrl;
  }

  const canonical = Object.keys(baseParams)
    .filter((key) => baseParams[key] !== undefined && baseParams[key] !== "")
    .sort()
    .map((key) => `${key}=${baseParams[key]}`)
    .join("&");

  const algorithm = config.signType === "RSA2" ? "RSA-SHA256" : "RSA-SHA1";
  const signer = crypto.createSign(algorithm);
  signer.update(canonical, "utf8");
  const sign = signer.sign(config.privateKeyObject, "base64");

  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(baseParams)) {
    params.set(key, value);
  }
  params.set("sign", sign);

  return `${config.gateway}?${params.toString()}`;
}
