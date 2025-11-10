import { NextRequest, NextResponse } from "next/server";
import { CourseStatus } from "@prisma/client";
import { getCurrentUser } from "@/lib/auth";
import { AppError, jsonError } from "@/lib/errors";
import { getClientIp } from "@/lib/http";
import { getClientKey, hitRateLimit } from "@/lib/rate-limit";
import { checkoutCreateSchema } from "@/lib/validators";
import { createPayment } from "@/lib/payments";
import { canViewCourse } from "@/lib/acl";
import { findCourseById } from "@/lib/services/course-service";
import { createOrder } from "@/lib/services/order-service";
import { isDatabaseAvailable } from "@/lib/env";

const WINDOW_MS = 60 * 1000;
const LIMIT = 10;

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      {
        error: {
          code: "AUTH_401",
          message: "请先登录再购买课程",
        },
      },
      { status: 401 },
    );
  }

  const ip = getClientIp(request);
  const rate = hitRateLimit(getClientKey(ip, "checkout-create"), LIMIT, WINDOW_MS);
  if (!rate.success) {
    return NextResponse.json(
      {
        error: {
          code: "RATE_LIMITED",
          message: "请求过于频繁，请稍后再试",
        },
      },
      { status: 429 },
    );
  }

  try {
    if (!isDatabaseAvailable()) {
      return NextResponse.json(
        {
          error: {
            code: "DATABASE_UNCONFIGURED",
            message: "尚未配置数据库连接，暂无法创建订单。",
          },
        },
        { status: 503 },
      );
    }

    const payload = await request.json();
    
    const parsed = checkoutCreateSchema.safeParse(payload);
    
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

    const course = await findCourseById(parsed.data.courseId);
    if (!course) {
      return NextResponse.json(
        {
          error: {
            code: "NOT_FOUND",
            message: "课程不存在",
          },
        },
        { status: 404 },
      );
    }

    if (!canViewCourse(course, user)) {
      return NextResponse.json(
        {
          error: {
            code: "ACL_403",
            message: "课程不可购买",
          },
        },
        { status: 403 },
      );
    }

    if (course.status !== CourseStatus.PUBLISHED) {
      return NextResponse.json(
        {
          error: {
            code: "ORDER_INVALID",
            message: "课程尚未发布，暂不可购买",
          },
        },
        { status: 400 },
      );
    }

    const order = await createOrder({
      userId: user.id,
      course,
      provider: parsed.data.provider,
      idempotencyKey: parsed.data.idempotencyKey,
    });

    const paymentResult = await createPayment({
      orderId: order.id,
      provider: parsed.data.provider,
      amountInCents: order.totalInCents,
      description: `${course.name}`.slice(0, 120),
      clientIp: ip && ip !== "unknown" ? ip : "127.0.0.1",
    });

    return NextResponse.json({
      orderId: order.id,
      status: order.status,
      paymentIntentUrl: paymentResult.redirectUrl,
      qrcodeUrl: paymentResult.qrcodeUrl,
    });
  } catch (error) {
    if (error instanceof AppError) {
      return jsonError(error);
    }
    return jsonError(error as Error);
  }
}
