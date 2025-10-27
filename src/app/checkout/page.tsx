import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { findCourseById } from "@/lib/services/course-service";
import { PriceTag } from "@/components/price-tag";
import { EmptyState } from "@/components/empty-state";
import { isDatabaseAvailable } from "@/lib/env";
import { CheckoutPaymentForm } from "@/components/checkout/checkout-payment-form";

interface CheckoutPageProps {
  searchParams: { courseId?: string };
}

export default async function CheckoutPage({ searchParams }: CheckoutPageProps) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/auth/login?next=/checkout");
  }

  const databaseAvailable = isDatabaseAvailable();

  if (!searchParams.courseId) {
    return (
      <section className="container py-16">
        <EmptyState
          title="购物车为空"
          description="请选择想要购买的课程后再前往结算。"
          action={{ label: "浏览课程", href: "/" }}
        />
      </section>
    );
  }

  const course = await findCourseById(searchParams.courseId);
  if (!course) {
    return (
      <section className="container py-16">
        <EmptyState
          title="未找到课程"
          description="可能已下架或不存在，换一个试试。"
          action={{ label: "返回首页", href: "/" }}
        />
      </section>
    );
  }

  return (
    <section className="container grid gap-10 py-16 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <div className="space-y-6">
        <h1 className="text-3xl font-semibold">结算中心</h1>
        <div className="rounded-2xl border border-border/80 bg-card p-6 shadow-sm">
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>订单编号</span>
            <span className="font-mono text-foreground">待创建</span>
          </div>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <dt className="text-muted-foreground">课程名称</dt>
              <dd className="font-medium text-foreground">{course.name}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-muted-foreground">讲师</dt>
              <dd className="font-medium text-foreground">
                {course.author?.nickname ?? "匿名讲师"}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-muted-foreground">实付金额</dt>
              <dd className="flex items-center gap-2 font-semibold text-primary">
                <PriceTag priceInCents={course.priceInCents} isFree={course.isFree} />
              </dd>
            </div>
          </dl>
          <p className="mt-4 text-xs text-muted-foreground">
            下单后默认使用模拟支付，可在支付成功页查看订单状态。如需接入真实支付，仅需替换 Provider 实现。
          </p>
        </div>
      </div>
      <div className="sticky top-24 space-y-4">
        <CheckoutPaymentForm
          course={{
            id: course.id,
            name: course.name,
            slug: course.slug,
            priceInCents: course.priceInCents,
            isFree: course.isFree,
          }}
          databaseAvailable={databaseAvailable}
        />
      </div>
    </section>
  );
}
