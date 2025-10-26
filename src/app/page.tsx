import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { listPublishedCourses } from "@/lib/services/course-service";
import { prisma } from "@/lib/db";
import { isDatabaseAvailable } from "@/lib/env";
import { CourseGrid } from "@/components/course-grid";
import { CourseCardData } from "@/components/course-card";
import { CourseGridSkeleton } from "@/components/skeletons";
import { Suspense } from "react";

async function CoursesSection() {
  const { items } = await listPublishedCourses({
    page: 1,
    pageSize: 9,
  });

  const user = await getCurrentUser();
  let purchasedIds = new Set<string>();

  const databaseAvailable = isDatabaseAvailable();

  if (databaseAvailable && user && items.length > 0) {
    const enrollments = await prisma.enrollment.findMany({
      where: {
        userId: user.id,
        courseId: { in: items.map((item) => item.id) },
      },
      select: { courseId: true },
    });
    purchasedIds = new Set(enrollments.map((item) => item.courseId));
  }

  const courses: CourseCardData[] = items.map((course) => ({
    ...course,
    isPurchased: purchasedIds.has(course.id),
  }));

  if (courses.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border/60 bg-muted/30 p-10 text-center">
        <h3 className="text-lg font-semibold text-foreground/90">课程筹备中</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          我们正在紧张筹备新课程，敬请期待～
        </p>
      </div>
    );
  }

  return <CourseGrid courses={courses} />;
}

export default function HomePage() {
  const databaseAvailable = isDatabaseAvailable();
  return (
    <div className="flex flex-col gap-16 pb-16">
      <section className="relative overflow-hidden bg-gradient-to-br from-primary/10 via-background to-background">
        <div className="container grid gap-10 py-24 md:grid-cols-[minmax(0,1fr)_minmax(0,420px)]">
          <div className="space-y-6">
            <span className="inline-flex items-center rounded-full bg-primary/10 px-4 py-1 text-xs font-semibold uppercase tracking-widest text-primary">
              知识生产 x 高质量交付
            </span>
            <h1 className="text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
              打造面向创作者的知识付费平台
            </h1>
            <p className="max-w-2xl text-base text-muted-foreground sm:text-lg">
              Pandacourse 提供课程展示、销售、学习的一体化解决方案，内置支付与内容管理能力，让你专注于打造卓越的学习体验。
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                href="#catalog"
                className="inline-flex items-center rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow transition hover:bg-primary/90"
              >
                浏览课程
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
              <Link
                href="/me/courses"
                className="inline-flex items-center text-sm font-medium text-primary transition hover:underline"
              >
                查看我的课程
              </Link>
            </div>
            <dl className="grid grid-cols-2 gap-6 pt-6 sm:grid-cols-3">
              <div>
                <dt className="text-xs uppercase tracking-wider text-muted-foreground">内容覆盖</dt>
                <dd className="text-2xl font-semibold text-foreground">全栈 / 创作 / AI</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wider text-muted-foreground">支付方式</dt>
                <dd className="text-2xl font-semibold text-foreground">Stripe · 微信 · 支付宝</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wider text-muted-foreground">学习体验</dt>
                <dd className="text-2xl font-semibold text-foreground">目录导航 + MDX</dd>
              </div>
            </dl>
          </div>
          <div className="relative isolate rounded-3xl border border-border/60 bg-card p-8 shadow-lg">
            <div className="flex flex-col gap-4">
              <h2 className="text-lg font-semibold text-foreground">你将获得</h2>
              <ul className="space-y-3 text-sm text-muted-foreground">
                <li>✅ 高可用课程目录与阅读体验</li>
                <li>✅ Stripe / MOCK 支付流程与幂等控制</li>
                <li>✅ Prisma 数据模型与后台管理接口</li>
                <li>✅ 支持 Markdown / MDX 的内容渲染</li>
              </ul>
              <p className="rounded-lg bg-primary/10 p-4 text-xs text-primary">
                使用示例种子数据即可启动项目，覆盖管理员、讲师与学员三个角色。
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="catalog" className="container space-y-8">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h2 className="text-2xl font-semibold">精选课程</h2>
            <p className="text-sm text-muted-foreground">
              围绕真实业务场景设计的课程矩阵，每一门都可直接落地。
            </p>
          </div>
          <Link href="/checkout" className="text-sm font-medium text-primary hover:underline">
            查看结算中心
          </Link>
        </div>
        <Suspense fallback={<CourseGridSkeleton />}>
          {/* @ts-expect-error Async Server Component */}
          <CoursesSection />
        </Suspense>
      </section>

      {!databaseAvailable ? (
        <section className="container">
          <div className="rounded-2xl border border-dashed border-border/60 bg-muted/30 p-6 text-sm text-muted-foreground">
            当前站点使用演示数据运行，未连接真实数据库。若需启用完整的登录、下单等功能，请配置
            <code className="mx-1 rounded bg-background px-1 py-0.5 text-xs">DATABASE_URL</code>
            并执行迁移与种子数据脚本。
          </div>
        </section>
      ) : null}
    </div>
  );
}
