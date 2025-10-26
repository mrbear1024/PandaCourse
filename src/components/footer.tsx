import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-border/80 bg-muted/30">
      <div className="container flex flex-col gap-4 py-10 text-sm text-muted-foreground md:flex-row md:items-center md:justify-between">
        <div className="space-y-1">
          <p className="font-medium text-foreground">Pandacourse 知识付费平台</p>
          <p className="max-w-xl text-xs text-muted-foreground/80">
            为创作者提供一体化的课程展示、销售与学习体验，支持 Stripe / 微信 / 支付宝 等多种支付方式。
          </p>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/privacy" className="hover:text-foreground transition-colors">
            隐私政策
          </Link>
          <Link href="/terms" className="hover:text-foreground transition-colors">
            服务条款
          </Link>
          <span>© {new Date().getFullYear()} Pandacourse</span>
        </div>
      </div>
    </footer>
  );
}
