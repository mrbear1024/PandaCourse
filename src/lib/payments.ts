import { PaymentProvider } from "@prisma/client";

export type SupportedProvider = Extract<
  PaymentProvider,
  "MOCK" | "WECHAT" | "ALIPAY" | "STRIPE"
>;

export type CreatePaymentResult = {
  ok: boolean;
  redirectUrl: string | null;
  qrcodeUrl: string | null;
};

export type ConfirmPaymentResult = {
  status: "SUCCESS" | "PENDING" | "FAILED";
  providerTradeNo?: string | null;
};

export async function createPayment(
  orderId: string,
  provider: SupportedProvider,
): Promise<CreatePaymentResult> {
  switch (provider) {
    case "MOCK":
      return {
        ok: true,
        redirectUrl: null,
        qrcodeUrl: null,
      };
    case "WECHAT":
      return {
        ok: true,
        redirectUrl: null,
        qrcodeUrl: `weixin://pay/mock/${orderId}`,
      };
    case "ALIPAY":
      return {
        ok: true,
        redirectUrl: `https://openapi.alipay.com/gateway.do?mock_order=${orderId}`,
        qrcodeUrl: null,
      };
    case "STRIPE":
      return {
        ok: true,
        redirectUrl: `https://checkout.stripe.com/mock/${orderId}`,
        qrcodeUrl: null,
      };
    default:
      return {
        ok: false,
        redirectUrl: null,
        qrcodeUrl: null,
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
