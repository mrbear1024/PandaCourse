import Link from "next/link";
import { Suspense } from "react";
import { getCurrentUser } from "@/lib/auth";
import { findOrderById } from "@/lib/services/order-service";
import { AppError } from "@/lib/errors";
import { Button } from "@/components/ui/button";

interface SuccessPageProps {
  searchParams: { orderId?: string; status?: string };
}

async function OrderStatus({ orderId }: { orderId: string }) {
  try {
    const order = await findOrderById(orderId);

    if (!order) {
      return <p className="text-sm text-muted-foreground">未找到订单信息。</p>;
    }

    const statusText = (() => {
      switch (order.status) {
        case "PAID":
          return "支付成功，课程已解锁。";
        case "PENDING":
          return "订单已创建，正在等待支付确认...";
        default:
          return `订单状态：${order.status}`;
      }
    })();

    return (
      <div className="space-y-2 text-sm text-muted-foreground">
        <p>订单号：{order.id}</p>
        <p>{statusText}</p>
      </div>
    );
  } catch (error) {
    if (error instanceof AppError && error.code === "DATABASE_UNCONFIGURED") {
      return (
        <p className="text-sm text-muted-foreground">
          暂未配置数据库连接，无法查询订单状态。请稍后再试或联系管理员。
        </p>
      );
    }
    throw error;
  }
}

export default async function CheckoutSuccessPage({ searchParams }: SuccessPageProps) {
  const user = await getCurrentUser();
  const orderId = searchParams.orderId;

  return (
    <section className="container flex flex-col items-center justify-center gap-6 py-24">
      <div className="rounded-3xl border border-border/80 bg-card p-10 text-center shadow-xl">
        <h1 className="text-3xl font-semibold text-foreground">支付结果</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          {searchParams.status === "PENDING"
            ? "我们正在确认你的支付，请稍后刷新或稍候查看订单状态。"
            : "感谢购买，祝学习愉快！"}
        </p>
        {orderId ? (
          <Suspense fallback={<p className="mt-4 text-sm text-muted-foreground">正在查询订单状态...</p>}>
            {/* @ts-expect-error Async Server Component */}
            <OrderStatus orderId={orderId} />
          </Suspense>
        ) : (
          <p className="mt-4 text-sm text-muted-foreground">未提供订单号</p>
        )}
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Button asChild>
            <Link href="/me/courses">进入我的课程</Link>
          </Button>
          <Button asChild variant="ghost">
            <Link href="/">返回首页</Link>
          </Button>
        </div>
      </div>
      {user ? (
        <p className="text-xs text-muted-foreground">
          如长时间未更新状态，可联系支持或确认支付渠道是否成功。
        </p>
      ) : null}
    </section>
  );
}
