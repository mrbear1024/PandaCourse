import Link from "next/link";
import { notFound } from "next/navigation";
import { Lock, PlayCircle } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { canReadArticle, canViewCourse } from "@/lib/acl";
import {
  getCourseDetailBySlug,
  getUserEnrollment,
} from "@/lib/services/course-service";
import { PriceTag } from "@/components/price-tag";
import { BuyButton } from "@/components/buy-button";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { isDatabaseAvailable } from "@/lib/env";

interface CourseContentProps {
  params: { slug: string };
}

export default async function CourseContentPage({ params }: CourseContentProps) {
  const data = await getCourseDetailBySlug(params.slug);
  if (!data) {
    notFound();
  }

  const user = await getCurrentUser();
  if (!canViewCourse(data.course, user)) {
    notFound();
  }

  const enrollment = user
    ? await getUserEnrollment(user.id, data.course.id)
    : null;

  const canAccessAll = Boolean(enrollment) || data.course.isFree;
  const databaseAvailable = isDatabaseAvailable();

  return (
    <div className="container grid gap-12 py-16 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <div className="space-y-6">
        <div className="space-y-2">
          <PriceTag priceInCents={data.course.priceInCents} isFree={data.course.isFree} />
          <h1 className="text-3xl font-semibold leading-tight">
            {data.course.name}
          </h1>
          <p className="text-sm text-muted-foreground">
            {data.course.highlight}
          </p>
        </div>
        <div className="rounded-2xl border border-border/80 bg-card p-6 shadow-sm">
          <h2 className="text-lg font-semibold">课程简介</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground whitespace-pre-line">
            {data.course.desc}
          </p>
          <div className="mt-6 flex items-center gap-3">
            <BuyButton
              courseId={data.course.id}
              isPurchased={canAccessAll}
              className="flex-1"
              disabled={!databaseAvailable}
            >
              {canAccessAll ? "继续学习" : "立即购买"}
            </BuyButton>
            <Button asChild variant="outline">
              <Link href={`/course/${data.course.slug}`}>课程详情</Link>
            </Button>
          </div>
          {!databaseAvailable ? (
            <p className="mt-3 text-xs text-muted-foreground">
              当前为演示数据模式，未连接数据库，购买功能不可用。
            </p>
          ) : null}
        </div>
      </div>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">章节目录</h2>
          <span className="text-xs text-muted-foreground">
            共 {data.articles.length} 章。
          </span>
        </div>
        <div className="space-y-3">
          {data.articles.map((article) => {
            const accessible = canReadArticle({
              user,
              course: data.course,
              article,
              enrollment,
            });
            return (
              <div
                key={article.slug}
                className="flex items-center justify-between rounded-xl border border-border/70 bg-card px-4 py-3 shadow-sm"
              >
                <div className="flex flex-col">
                  <span className="text-sm font-semibold text-foreground">
                    {article.position}. {article.title}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {article.isFreePreview ? "试读章节" : "正式内容"}
                  </span>
                </div>
                {accessible ? (
                  <Button asChild size="sm" className="gap-1">
                    <Link href={`/course/${data.course.slug}/read/${article.slug}`}>
                      <PlayCircle className="h-4 w-4" /> 阅读
                    </Link>
                  </Button>
                ) : (
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Lock className="h-4 w-4" />
                    {article.isFreePreview ? (
                      <Badge variant="secondary">试读</Badge>
                    ) : (
                      <span>购买后解锁</span>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
