import { NextRequest, NextResponse } from "next/server";
import { OrderStatus, PaymentProvider } from "@prisma/client";
import { getCurrentUser } from "@/lib/auth";
import { AppError, jsonError } from "@/lib/errors";
import { checkoutConfirmSchema } from "@/lib/validators";
import { confirmPayment } from "@/lib/payments";
import { findOrderById, markOrderPaid } from "@/lib/services/order-service";
import { isDatabaseAvailable } from "@/lib/env";

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      {
        error: {
          code: "AUTH_401",
          message: "请先登录",
        },
      },
      { status: 401 },
    );
  }

  try {
    if (!isDatabaseAvailable()) {
      return NextResponse.json(
        {
          error: {
            code: "DATABASE_UNCONFIGURED",
            message: "尚未配置数据库连接，无法确认支付状态。",
          },
        },
        { status: 503 },
      );
    }

    const payload = await request.json();
    const parsed = checkoutConfirmSchema.safeParse(payload);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: {
            code: "VALIDATION_ERROR",
            message: parsed.error.errors[0]?.message ?? "参数错误",
          },
        },
        { status: 400 },
      );
    }

    const order = await findOrderById(parsed.data.orderId);

    if (!order) {
      return NextResponse.json(
        {
          error: {
            code: "NOT_FOUND",
            message: "订单不存在",
          },
        },
        { status: 404 },
      );
    }

    if (order.userId !== user.id) {
      return NextResponse.json(
        {
          error: {
            code: "ACL_403",
            message: "无权操作该订单",
          },
        },
        { status: 403 },
      );
    }

    if (order.status === OrderStatus.PAID) {
      return NextResponse.json({ status: "PAID" });
    }

    const provider = order.provider as PaymentProvider;
    const confirmation = await confirmPayment(
      order.id,
      provider,
      parsed.data.providerResult,
    );

    if (confirmation.status === "SUCCESS") {
      await markOrderPaid(order.id, confirmation.providerTradeNo ?? undefined);
      return NextResponse.json({ status: "PAID" });
    }

    if (confirmation.status === "PENDING") {
      return NextResponse.json({ status: "PENDING" });
    }

    throw new AppError("PAYMENT_FAILED", "支付失败，请稍后重试", 400);
  } catch (error) {
    if (error instanceof AppError) {
      return jsonError(error);
    }
    return jsonError(error as Error);
  }
}
