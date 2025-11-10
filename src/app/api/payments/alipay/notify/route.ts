import { NextRequest, NextResponse } from "next/server";
import {
  getAlipayConfig,
  parseAlipayFormBody,
  verifyAlipaySignature,
} from "@/lib/payments/alipay";
import { markOrderPaid } from "@/lib/services/order-service";
import { AppError } from "@/lib/errors";

function textResponse(body: string, status = 200) {
  return new NextResponse(body, {
    status,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
}

const SUCCESS_STATUSES = new Set(["TRADE_SUCCESS", "TRADE_FINISHED"]);

export async function POST(request: NextRequest) {
  try {
    const bodyText = await request.text();
    if (!bodyText) {
      return textResponse("failure", 400);
    }

    const params = parseAlipayFormBody(bodyText);
    if (Object.keys(params).length === 0) {
      return textResponse("failure", 400);
    }

    const config = getAlipayConfig();
    if (params.app_id && params.app_id !== config.appId) {
      console.warn("[alipay-notify] unexpected app_id", params.app_id);
      return textResponse("failure", 400);
    }

    const signatureValid = verifyAlipaySignature(params);
    if (!signatureValid) {
      return textResponse("failure", 400);
    }

    const tradeStatus = params.trade_status;
    const outTradeNo = params.out_trade_no;
    const tradeNo = params.trade_no;

    if (!outTradeNo || !tradeStatus) {
      return textResponse("failure", 400);
    }

    if (SUCCESS_STATUSES.has(tradeStatus)) {
      try {
        await markOrderPaid(outTradeNo, tradeNo);
      } catch (error) {
        if (error instanceof AppError) {
          console.error("[alipay-notify]", error);
          return textResponse("failure", error.status);
        }
        throw error;
      }
    }

    return textResponse("success");
  } catch (error) {
    console.error("[alipay-notify]", error);
    return textResponse("failure", 500);
  }
}
