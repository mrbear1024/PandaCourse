import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { canViewCourse } from "@/lib/acl";
import {
  getCourseDetailBySlug,
  getUserEnrollment,
} from "@/lib/services/course-service";
import { PriceTag } from "@/components/price-tag";
import { BuyButton } from "@/components/buy-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { isDatabaseAvailable } from "@/lib/env";

interface CoursePageProps {
  params: { slug: string };
}

export default async function CourseDetailPage({ params }: CoursePageProps) {
  const data = await getCourseDetailBySlug(params.slug);
  if (!data) {
    notFound();
  }

  const currentUser = await getCurrentUser();
  if (!canViewCourse(data.course, currentUser)) {
    notFound();
  }

  const enrollment = currentUser
    ? await getUserEnrollment(currentUser.id, data.course.id)
    : null;

  const isPurchased = Boolean(enrollment) || data.course.isFree;
  const databaseAvailable = isDatabaseAvailable();

  return (
    <div className="container grid gap-12 py-16 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <div className="space-y-6">
        <div>
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            {data.course.category ? (
              <Badge variant="outline">{data.course.category}</Badge>
            ) : null}
            <PriceTag
              priceInCents={data.course.priceInCents}
              isFree={data.course.isFree}
            />
          </div>
          <h1 className="mt-4 text-4xl font-semibold leading-tight">
            {data.course.name}
          </h1>
          <p className="mt-3 text-base text-muted-foreground">
            {data.course.highlight}
          </p>
        </div>
        <div className="grid gap-4 rounded-2xl border border-border/80 bg-card p-6 shadow-sm">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">讲师</span>
            <span className="font-medium text-foreground">
              {data.course.author.nickname ?? "匿名讲师"}
            </span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">课程长度</span>
            <span className="font-medium text-foreground">
              {data.course.totalLessons} 课时 · {data.course.totalDuration} 分钟
            </span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">标签</span>
            <span className="flex flex-wrap gap-2 text-xs text-primary">
              {data.course.tags?.map((tag) => (
                <span key={tag} className="rounded-full bg-primary/10 px-2 py-0.5">
                  #{tag}
                </span>
              )) || "--"}
            </span>
          </div>
          <div className="flex items-center gap-2 pt-2">
            <BuyButton
              courseId={data.course.id}
              isPurchased={isPurchased}
              className="flex-1"
              disabled={!databaseAvailable}
            >
              {isPurchased ? "进入学习" : "立即购买"}
            </BuyButton>
            {isPurchased ? (
              <Button asChild variant="outline">
                <Link href={`/course/${data.course.slug}/content`}>目录</Link>
              </Button>
            ) : (
              <Button asChild variant="outline">
                <Link href={`/checkout?courseId=${data.course.id}`}>加入订单</Link>
              </Button>
            )}
          </div>
          {!databaseAvailable ? (
            <p className="text-xs text-muted-foreground">
              当前站点运行在演示模式，尚未接入数据库，购买功能已禁用。
            </p>
          ) : null}
        </div>
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">课程亮点</h2>
          <div className="prose prose-neutral max-w-none text-muted-foreground dark:prose-invert">
            {data.course.desc.split("\n").map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
        </section>
      </div>
      <aside className="space-y-6">
        <div className="relative aspect-square overflow-hidden rounded-3xl border border-border/80 bg-muted shadow-lg">
          <Image
            src={data.course.coverUrl || "/placeholder-course.svg"}
            alt={data.course.name}
            fill
            sizes="(max-width: 768px) 100vw, 40vw"
            className="object-cover"
          />
        </div>
        <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-sm">
          <h2 className="text-lg font-semibold">课程目录</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {data.articles.map((article) => (
              <li key={article.slug} className="flex items-center justify-between">
                <span className="line-clamp-1">
                  {article.position}. {article.title}
                </span>
                {article.isFreePreview ? (
                  <Badge variant="outline">试读</Badge>
                ) : null}
              </li>
            ))}
          </ul>
          <Button asChild variant="ghost" className="mt-4 w-full">
            <Link href={`/course/${data.course.slug}/content`}>查看完整目录</Link>
          </Button>
        </div>
      </aside>
    </div>
  );
}
