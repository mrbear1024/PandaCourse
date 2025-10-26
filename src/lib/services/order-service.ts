import {
  OrderStatus,
  PaymentProvider,
  PaymentStatus,
  Prisma,
} from "@prisma/client";
import { AppError } from "@/lib/errors";
import { prisma } from "@/lib/db";
import { getUserEnrollment } from "./course-service";
import { isDatabaseAvailable } from "@/lib/env";

type CreateOrderArgs = {
  userId: string;
  course: {
    id: string;
    name: string;
    priceInCents: number;
    coverUrl: string;
    isFree: boolean;
  };
  provider: PaymentProvider;
  idempotencyKey?: string | null;
};

export async function findOrderByIdempotencyKey(
  userId: string,
  idempotencyKey: string,
) {
  if (!isDatabaseAvailable()) {
    return null;
  }
  return prisma.order.findFirst({
    where: {
      userId,
      idempotencyKey,
    },
    include: {
      payment: true,
      items: true,
    },
  });
}

export async function createOrder({
  userId,
  course,
  provider,
  idempotencyKey,
}: CreateOrderArgs) {
  if (!isDatabaseAvailable()) {
    throw new AppError(
      "DATABASE_UNCONFIGURED",
      "尚未配置数据库连接，暂无法创建订单。请先设置 DATABASE_URL 并迁移数据库。",
      500,
    );
  }
  if (course.isFree) {
    throw new AppError(
      "ORDER_INVALID",
      "该课程为免费课程，无需购买。",
      400,
    );
  }

  const enrollment = await getUserEnrollment(userId, course.id);
  if (enrollment) {
    throw new AppError(
      "ORDER_INVALID",
      "你已经拥有该课程，无需重复购买。",
      400,
    );
  }

  if (idempotencyKey) {
    const existing = await findOrderByIdempotencyKey(userId, idempotencyKey);
    if (existing) {
      return existing;
    }
  }

  return prisma.$transaction(async (tx) => {
    const order = await tx.order.create({
      data: {
        userId,
        provider,
        totalInCents: course.priceInCents,
        idempotencyKey: idempotencyKey ?? null,
        status: OrderStatus.PENDING,
        items: {
          create: [
            {
              courseId: course.id,
              title: course.name,
              coverUrl: course.coverUrl,
              unitPrice: course.priceInCents,
              quantity: 1,
            },
          ],
        },
        payment: {
          create: {
            provider,
            amountInCents: course.priceInCents,
            status: PaymentStatus.PENDING,
          },
        },
      },
      include: {
        payment: true,
        items: true,
      },
    });

    return order;
  });
}

export async function markOrderPaid(orderId: string, providerTradeNo?: string) {
  if (!isDatabaseAvailable()) {
    throw new AppError(
      "DATABASE_UNCONFIGURED",
      "尚未配置数据库连接，无法更新订单状态。",
      500,
    );
  }
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: orderId },
      include: {
        items: true,
        payment: true,
      },
    });

    if (!order) {
      throw new AppError("NOT_FOUND", "订单不存在", 404);
    }

    if (order.status === OrderStatus.PAID) {
      return order;
    }

    const [payment] = await Promise.all([
      tx.payment.update({
        where: { orderId },
        data: {
          status: PaymentStatus.SUCCESS,
          providerTradeNo: providerTradeNo ?? order.payment?.providerTradeNo,
          paidAt: new Date(),
        },
      }),
      tx.order.update({
        where: { id: orderId },
        data: {
          status: OrderStatus.PAID,
        },
      }),
    ]);

    // 发放 Enrollment
    for (const item of order.items) {
      await tx.enrollment.upsert({
        where: {
          userId_courseId: {
            userId: order.userId,
            courseId: item.courseId,
          },
        },
        update: {},
        create: {
          userId: order.userId,
          courseId: item.courseId,
          source: "order",
        },
      });
    }

    return {
      ...order,
      status: OrderStatus.PAID,
      payment: {
        ...payment,
        status: PaymentStatus.SUCCESS,
      },
    };
  });
}

export async function findOrderById(orderId: string) {
  if (!isDatabaseAvailable()) {
    throw new AppError(
      "DATABASE_UNCONFIGURED",
      "尚未配置数据库连接，无法查询订单。",
      500,
    );
  }
  return prisma.order.findUnique({
    where: { id: orderId },
    include: {
      payment: true,
      items: true,
    },
  });
}
