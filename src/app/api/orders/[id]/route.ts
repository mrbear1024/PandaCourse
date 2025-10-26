import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { isAdmin } from "@/lib/acl";
import { jsonError } from "@/lib/errors";
import { findOrderById } from "@/lib/services/order-service";
import { isDatabaseAvailable } from "@/lib/env";

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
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

    if (!isDatabaseAvailable()) {
      return NextResponse.json(
        {
          error: {
            code: "DATABASE_UNCONFIGURED",
            message: "尚未配置数据库连接，无法查询订单。",
          },
        },
        { status: 503 },
      );
    }

    const order = await findOrderById(params.id);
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

    if (order.userId !== user.id && !isAdmin(user)) {
      return NextResponse.json(
        {
          error: {
            code: "ACL_403",
            message: "无权查看该订单",
          },
        },
        { status: 403 },
      );
    }

    return NextResponse.json({
      order: {
        id: order.id,
        status: order.status,
        provider: order.provider,
        totalInCents: order.totalInCents,
        payment: order.payment,
      },
    });
  } catch (error) {
    return jsonError(error as Error);
  }
}
