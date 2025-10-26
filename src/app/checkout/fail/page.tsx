import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function CheckoutFailPage() {
  return (
    <section className="container flex min-h-[60vh] flex-col items-center justify-center gap-6 py-24 text-center">
      <div className="space-y-4">
        <h1 className="text-3xl font-semibold text-destructive">支付未完成</h1>
        <p className="text-sm text-muted-foreground">
          我们没有收到支付成功的通知，你可以返回订单页重试或更换支付方式。
        </p>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button asChild>
          <Link href="/checkout">返回结算中心</Link>
        </Button>
        <Button asChild variant="ghost">
          <Link href="/">返回首页</Link>
        </Button>
      </div>
    </section>
  );
}
