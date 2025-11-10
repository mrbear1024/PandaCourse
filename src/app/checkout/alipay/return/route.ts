import { NextRequest, NextResponse } from "next/server";
import {
  collectAlipaySearchParams,
  getAlipayConfig,
  verifyAlipaySignature,
} from "@/lib/payments/alipay";
import { markOrderPaid } from "@/lib/services/order-service";
import { AppError } from "@/lib/errors";

const SUCCESS_STATUSES = new Set(["TRADE_SUCCESS", "TRADE_FINISHED"]);
const PENDING_STATUSES = new Set(["WAIT_BUYER_PAY"]);

function redirectToSuccess(request: NextRequest, orderId?: string, status?: string) {
  const redirectUrl = new URL("/checkout/success", request.url);
  redirectUrl.search = "";
  if (orderId) {
    redirectUrl.searchParams.set("orderId", orderId);
  }
  if (status) {
    redirectUrl.searchParams.set("status", status);
  }
  return NextResponse.redirect(redirectUrl);
}

function redirectToFail(request: NextRequest, reason?: string) {
  const redirectUrl = new URL("/checkout/fail", request.url);
  redirectUrl.search = "";
  if (reason) {
    redirectUrl.searchParams.set("reason", reason);
  }
  return NextResponse.redirect(redirectUrl);
}

export async function GET(request: NextRequest) {
  try {
    const params = collectAlipaySearchParams(request.nextUrl.searchParams);
    if (Object.keys(params).length === 0) {
      return redirectToFail(request, "missing_params");
    }

    let config;
    try {
      config = getAlipayConfig();
    } catch (error) {
      console.error("[alipay-return] missing config", error);
      return redirectToFail(request, "config_error");
    }

    if (params.app_id && params.app_id !== config.appId) {
      console.warn("[alipay-return] unexpected app_id", params.app_id);
      return redirectToFail(request, "app_mismatch");
    }

    if (!verifyAlipaySignature(params)) {
      console.warn("[alipay-return] signature invalid");
      return redirectToFail(request, "invalid_signature");
    }

    const orderId = params.out_trade_no;
    const tradeStatus = params.trade_status;
    if (!orderId || !tradeStatus) {
      return redirectToFail(request, "missing_fields");
    }

    if (SUCCESS_STATUSES.has(tradeStatus)) {
      let successStatus: "SUCCESS" | "PENDING" = "SUCCESS";
      try {
        await markOrderPaid(orderId, params.trade_no);
      } catch (error) {
        if (error instanceof AppError) {
          if (error.code === "DATABASE_UNCONFIGURED") {
            successStatus = "PENDING";
          } else if (error.code === "NOT_FOUND") {
            console.error("[alipay-return] order not found", orderId);
            return redirectToFail(request, "order_not_found");
          } else {
            console.error("[alipay-return] app error", error);
            return redirectToFail(request, error.code.toLowerCase());
          }
        } else {
          console.error("[alipay-return] unexpected error", error);
          return redirectToFail(request, "internal_error");
        }
      }
      return redirectToSuccess(request, orderId, successStatus);
    }

    if (PENDING_STATUSES.has(tradeStatus)) {
      return redirectToSuccess(request, orderId, "PENDING");
    }

    return redirectToFail(request, tradeStatus.toLowerCase());
  } catch (error) {
    console.error("[alipay-return]", error);
    return redirectToFail(request, "internal_error");
  }
}
