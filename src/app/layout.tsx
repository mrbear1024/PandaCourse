import type { Metadata } from "next";
import { cn } from "@/lib/utils";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Pandacourse 知识付费平台",
    template: "%s · Pandacourse",
  },
  description:
    "Pandacourse 帮助创作者构建课程展示、销售、学习的一体化体验，为学员提供高质量内容与流畅的学习流程。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body
        className={cn(
          "min-h-screen bg-background font-sans antialiased text-foreground",
        )}
      >
        <div className="relative flex min-h-screen flex-col">
          {/* @ts-expect-error Async Server Component */}
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </div>
      </body>
    </html>
  );
}
