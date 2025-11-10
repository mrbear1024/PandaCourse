import { PaymentProvider } from "@prisma/client";
import { AppError } from "@/lib/errors";
import { prisma } from "@/lib/db";
import {
  createWechatH5Payment,
  queryWechatPayment,
} from "@/lib/payments/wechat";
import { buildAlipayPagePayUrl, isAlipayConfigured } from "@/lib/payments/alipay";

export type SupportedProvider = Extract<
  PaymentProvider,
  "MOCK" | "WECHAT" | "ALIPAY" | "STRIPE"
>;

export type CreatePaymentResult = {
  ok: boolean;
  redirectUrl: string | null;
  qrcodeUrl: string | null;
  providerPayload?: Record<string, unknown> | null;
};

export type ConfirmPaymentResult = {
  status: "SUCCESS" | "PENDING" | "FAILED";
  providerTradeNo?: string | null;
};

export type CreatePaymentContext = {
  orderId: string;
  provider: SupportedProvider;
  amountInCents: number;
  description: string;
  clientIp?: string | null;
};

export async function createPayment({
  orderId,
  provider,
  amountInCents,
  description,
  clientIp,
}: CreatePaymentContext): Promise<CreatePaymentResult> {
  switch (provider) {
    case "MOCK":
      return {
        ok: true,
        redirectUrl: null,
        qrcodeUrl: null,
        providerPayload: null,
      };
    case "WECHAT":
      try {
        const result = await createWechatH5Payment({
          outTradeNo: orderId,
          amountInCents,
          description,
          clientIp: clientIp ?? "127.0.0.1",
        });
        try {
          await prisma.payment.update({
            where: { orderId },
            data: {
              paymentIntentId: result.prepayId,
            },
          });
        } catch (error) {
          console.warn("[wechat] persist prepay id failed", error);
        }
        return {
          ok: true,
          redirectUrl: result.h5Url,
          qrcodeUrl: null,
          providerPayload: {
            prepayId: result.prepayId,
          },
        };
      } catch (error) {
        const message =
          (error as Error).message ?? "创建微信支付订单失败，请稍后再试。";
        throw new AppError("WECHAT_CREATE_FAILED", message, 500);
      }
    case "ALIPAY": {
      const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
      const fallbackRedirect = `${appUrl}/checkout/alipay/mock?orderId=${encodeURIComponent(orderId)}`;
      if (!isAlipayConfigured()) {
        console.warn("[alipay] config missing, fallback to mock redirect");
        return {
          ok: true,
          redirectUrl: fallbackRedirect,
          qrcodeUrl: null,
          providerPayload: null,
        };
      }
      try {
        const redirectUrl = buildAlipayPagePayUrl({
          outTradeNo: orderId,
          totalAmountInCents: amountInCents,
          subject: description,
        });
        return {
          ok: true,
          redirectUrl,
          qrcodeUrl: null,
          providerPayload: null,
        };
      } catch (error) {
        if (error instanceof AppError && error.code === "ALIPAY_KEY_INVALID") {
          console.warn("[alipay] private key invalid, fallback to mock redirect");
          return {
            ok: true,
            redirectUrl: fallbackRedirect,
            qrcodeUrl: null,
            providerPayload: null,
          };
        }
        console.error("createAlipayPagePayUrl error", error);
        const message =
          (error as Error).message ?? "创建支付宝支付订单失败，请稍后再试。";
        throw new AppError("ALIPAY_CREATE_FAILED", message, 500);
      }
    }
    case "STRIPE":
      return {
        ok: true,
        redirectUrl: `https://checkout.stripe.com/mock/${orderId}`,
        qrcodeUrl: null,
        providerPayload: null,
      };
    default:
      return {
        ok: false,
        redirectUrl: null,
        qrcodeUrl: null,
        providerPayload: null,
      };
  }
}

export async function confirmPayment(
  orderId: string,
  provider: SupportedProvider,
  payload?: unknown,
): Promise<ConfirmPaymentResult> {
  switch (provider) {
    case "MOCK":
      return {
        status: "SUCCESS",
        providerTradeNo: `MOCK-${orderId}`,
      };
    case "WECHAT":
      try {
        const query = await queryWechatPayment(orderId);
        if (query.tradeState === "SUCCESS") {
          return {
            status: "SUCCESS",
            providerTradeNo: query.transactionId ?? null,
          };
        }
        if (["USERPAYING", "NOTPAY"].includes(query.tradeState)) {
          return {
            status: "PENDING",
          };
        }
        return {
          status: "FAILED",
        };
      } catch (error) {
        const message =
          (error as Error).message ?? "查询微信支付状态失败，请稍后再试。";
        throw new AppError("WECHAT_QUERY_FAILED", message, 500);
      }
    case "ALIPAY":
      return {
        status: "SUCCESS",
        providerTradeNo:
          (payload as { tradeNo?: string } | undefined)?.tradeNo ?? null,
      };
    case "STRIPE":
      return {
        status: "PENDING",
      };
    default:
      return {
        status: "FAILED",
      };
  }
}
