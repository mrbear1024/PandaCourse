import { NextRequest, NextResponse } from "next/server";
import { decryptWechatResource, verifyWechatSignature } from "@/lib/payments/wechat";
import { markOrderPaid } from "@/lib/services/order-service";
import { AppError } from "@/lib/errors";

function jsonResponse(body: Record<string, unknown>, status = 200) {
  return NextResponse.json(body, { status });
}

export async function POST(request: NextRequest) {
  try {
    const bodyText = await request.text();
    const isValid = verifyWechatSignature(request.headers, bodyText);
    if (!isValid) {
      return jsonResponse({ code: "FAIL", message: "SIGNATURE_INVALID" }, 401);
    }

    let parsed: any;
    try {
      parsed = JSON.parse(bodyText);
    } catch (error) {
      return jsonResponse({ code: "FAIL", message: "INVALID_JSON" }, 400);
    }

    const resource = parsed?.resource;
    if (!resource) {
      return jsonResponse({ code: "FAIL", message: "RESOURCE_MISSING" }, 400);
    }

    let decrypted: Record<string, any>;
    try {
      decrypted = decryptWechatResource(resource);
    } catch (error) {
      return jsonResponse({ code: "FAIL", message: (error as Error).message }, 500);
    }

    const tradeState = decrypted.trade_state as string | undefined;
    const outTradeNo = decrypted.out_trade_no as string | undefined;
    const transactionId = decrypted.transaction_id as string | undefined;

    if (!outTradeNo) {
      return jsonResponse({ code: "FAIL", message: "OUT_TRADE_NO_MISSING" }, 400);
    }

    if (tradeState === "SUCCESS") {
      try {
        await markOrderPaid(outTradeNo, transactionId ?? undefined);
      } catch (error) {
        if (error instanceof AppError) {
          return jsonResponse({ code: "FAIL", message: error.code }, error.status);
        }
        throw error;
      }
    }

    return jsonResponse({ code: "SUCCESS" });
  } catch (error) {
    console.error("[wechat-notify]", error);
    const message = (error as Error).message ?? "INTERNAL_ERROR";
    return jsonResponse({ code: "FAIL", message }, 500);
  }
}
