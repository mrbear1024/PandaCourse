import Link from "next/link";
import { Button } from "@/components/ui/button";

type MockPageProps = {
  searchParams: {
    orderId?: string;
  };
};

export default function AlipayMockPage({ searchParams }: MockPageProps) {
  const orderId = searchParams.orderId ?? "MOCK-ORDER";
  const successUrl = `/checkout/success?orderId=${encodeURIComponent(orderId)}&status=SUCCESS`;
  const failUrl = `/checkout/fail?reason=alipay_mock`;

  return (
    <section className="container flex min-h-[60vh] flex-col items-center justify-center gap-6 py-24 text-center">
      <div className="space-y-4 max-w-xl">
        <h1 className="text-3xl font-semibold">支付宝模拟支付</h1>
        <p className="text-sm text-muted-foreground">
          当前环境尚未配置真实的支付宝网关，我们提供一个模拟页面帮助你在本地调试流程。
        </p>
        <p className="text-sm text-muted-foreground">订单号：{orderId}</p>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button asChild>
          <Link href={successUrl}>模拟支付成功</Link>
        </Button>
        <Button asChild variant="secondary">
          <Link href={failUrl}>模拟支付失败</Link>
        </Button>
        <Button asChild variant="ghost">
          <Link href="/">返回首页</Link>
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">
        如需接入真实支付宝，请在环境变量中补齐 ALIPAY_APP_ID、ALIPAY_PRIVATE_KEY，并配置对应公钥与回调地址。
      </p>
    </section>
  );
}
