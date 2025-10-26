import Link from "next/link";
import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/auth";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export async function Header() {
  const user = await getCurrentUser();
  const initials = user?.nickname?.slice(0, 1) ?? user?.email?.slice(0, 1) ?? "U";

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/80 bg-background/95 backdrop-blur">
      <div className="container flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-2 text-lg font-semibold">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-sm text-primary-foreground shadow">P</span>
          <span className="hidden sm:inline">Pandacourse</span>
        </Link>

        <nav className="flex items-center gap-6 text-sm font-medium text-muted-foreground">
          <Link href="/" className="hover:text-foreground transition-colors">
            首页
          </Link>
          <Link href="/me/courses" className="hover:text-foreground transition-colors">
            我的课程
          </Link>
          <Link href="/checkout" className="hover:text-foreground transition-colors hidden md:inline-flex">
            结算中心
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-3">
              <Link
                href="/me/courses"
                className="flex items-center gap-3 rounded-full border border-border/80 bg-card px-3 py-1 text-sm font-medium transition hover:border-border"
              >
                <Avatar className="h-8 w-8">
                  <AvatarFallback>{initials.toUpperCase()}</AvatarFallback>
                </Avatar>
                <span className="hidden sm:inline text-foreground/90">
                  {user.nickname ?? user.email}
                </span>
              </Link>
              <form action="/api/auth/signout" method="post">
                <Button type="submit" variant="ghost" size="sm">
                  退出
                </Button>
              </form>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Button asChild variant="ghost" size="sm">
                <Link href="/auth/login">登录</Link>
              </Button>
              <Button asChild size="sm">
                <Link href="/auth/register">注册</Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
