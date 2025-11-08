import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import {
  listPublishedCourses,
  type CourseCardDTO,
} from "@/lib/services/course-service";
import { prisma } from "@/lib/db";
import { isDatabaseAvailable } from "@/lib/env";
import { CourseGrid } from "@/components/course-grid";
import { CourseCardData } from "@/components/course-card";
import { CourseGridSkeleton } from "@/components/skeletons";
import { Suspense } from "react";

async function CoursesSection() {
  const courses = await fetchFeaturedCourses();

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

async function AllCoursesSection() {
  const courses = await fetchAllCourses();

  if (courses.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border/60 bg-muted/30 p-10 text-center">
        <h3 className="text-lg font-semibold text-foreground/90">暂无课程</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          新课程正在制作中，欢迎先收藏页面。
        </p>
      </div>
    );
  }

  return <CourseGrid courses={courses} />;
}

async function decorateWithPurchases(items: CourseCardDTO[]): Promise<CourseCardData[]> {
  const user = await getCurrentUser();
  const databaseAvailable = isDatabaseAvailable();
  let purchasedIds = new Set<string>();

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

  return items.map((course) => ({
    ...course,
    isPurchased: purchasedIds.has(course.id),
  }));
}

async function fetchFeaturedCourses(): Promise<CourseCardData[]> {
  const { items } = await listPublishedCourses({
    page: 1,
    pageSize: 9,
  });

  return decorateWithPurchases(items);
}

async function fetchAllCourses(): Promise<CourseCardData[]> {
  const pageSize = 24;
  const collected: CourseCardDTO[] = [];
  let page = 1;

  while (true) {
    const { total, items } = await listPublishedCourses({
      page,
      pageSize,
    });

    if (items.length === 0) {
      break;
    }

    collected.push(...items);

    if (collected.length >= total) {
      break;
    }

    page += 1;
  }

  return decorateWithPurchases(collected);
}

export default function HomePage() {
  const databaseAvailable = isDatabaseAvailable();
  return (
    <div className="flex flex-col gap-16 pb-16">
      <section className="relative overflow-hidden bg-gradient-to-br from-primary/10 via-background to-background">
        <div className="container grid gap-10 py-24 md:grid-cols-[minmax(0,1fr)_minmax(0,420px)]">
          <div className="space-y-6">
            <span className="inline-flex items-center rounded-full bg-primary/10 px-4 py-1 text-xs font-semibold uppercase tracking-widest text-primary">
              全栈知识 x 实战课程
            </span>
            <h1 className="text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
              一站掌握算法、概率、增长与个人品牌
            </h1>
            <p className="max-w-2xl text-base text-muted-foreground sm:text-lg">
              Pandacourse 精选多门深度课程，涵盖《算法思维：高手决策的思考框架》《概率：应对不确定性决策的数学工具》《X 增长的系统方法论》《打造个人IP之路》《X 从0到50k增长之路》等核心主题，帮助你在实践场景中快速升级认知与能力。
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
                <dt className="text-xs uppercase tracking-wider text-muted-foreground">课程方向</dt>
                <dd className="text-2xl font-semibold text-foreground">算法 · 概率 · 增长</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wider text-muted-foreground">学习形式</dt>
                <dd className="text-2xl font-semibold text-foreground">实战案例 + 练习</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wider text-muted-foreground">更新节奏</dt>
                <dd className="text-2xl font-semibold text-foreground">按季迭代内容</dd>
              </div>
            </dl>
          </div>
          <div className="relative isolate rounded-3xl border border-border/60 bg-card p-8 shadow-lg">
            <div className="flex flex-col gap-4">
              <h2 className="text-lg font-semibold text-foreground">当季推荐课程</h2>
              <ul className="space-y-3 text-sm text-muted-foreground">
                <li>🎯 《算法思维：高手决策的思考框架》——从复杂问题中抽丝剥茧。</li>
                <li>🧠 《概率：应对不确定性决策的数学工具》——以数据推演最优选择。</li>
                <li>🚀 《X 增长的系统方法论》——构建可复制的增长飞轮。</li>
                <li>🌱 《打造个人IP之路》——定位、内容与品牌一体化实践。</li>
                <li>📈 《X 从0到50k增长之路》——拆解真实增长项目的关键动作。</li>
              </ul>
              <p className="rounded-lg bg-primary/10 p-4 text-xs text-primary">
                所有课程均配套案例拆解、练习任务与复盘指南，帮助你把知识转化为结果。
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
        </div>
        <Suspense fallback={<CourseGridSkeleton />}>
          {/* @ts-expect-error Async Server Component */}
          <CoursesSection />
        </Suspense>
      </section>

      <section className="container space-y-8">
        <div className="space-y-1">
          <h2 className="text-2xl font-semibold">全部课程</h2>
          <p className="text-sm text-muted-foreground">
            一次浏览平台内所有课程，随时挑选与你当前阶段最匹配的学习路径。
          </p>
        </div>
        <Suspense fallback={<CourseGridSkeleton />}>
          {/* @ts-expect-error Async Server Component */}
          <AllCoursesSection />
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
