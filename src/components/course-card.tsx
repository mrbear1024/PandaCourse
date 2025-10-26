import Image from "next/image";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PriceTag } from "@/components/price-tag";

export type CourseCardData = {
  id: string;
  slug: string;
  name: string;
  coverUrl: string;
  highlight: string | null;
  priceInCents: number;
  isFree: boolean;
  author: {
    id: string;
    nickname: string | null;
  };
  isPurchased?: boolean;
};

export function CourseCard({ course }: { course: CourseCardData }) {
  return (
    <Card className="group overflow-hidden border-border/80 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
      <div className="relative aspect-video w-full overflow-hidden bg-muted">
        <Image
          src={course.coverUrl || "/placeholder-course.svg"}
          alt={course.name}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          className="object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3 flex items-center gap-2">
          <PriceTag priceInCents={course.priceInCents} isFree={course.isFree} />
          {course.isPurchased ? (
            <Badge variant="secondary">已购</Badge>
          ) : null}
        </div>
      </div>
      <CardContent className="flex flex-col gap-4 p-6">
        <div className="flex flex-col gap-2">
          <Link
            href={`/course/${course.slug}`}
            className="text-lg font-semibold leading-tight tracking-tight line-clamp-2 text-foreground"
          >
            {course.name}
          </Link>
          <p className="text-sm text-muted-foreground line-clamp-3">
            {course.highlight ?? "这门课程包含结构化的内容，帮助你快速上手。"}
          </p>
        </div>
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>讲师：{course.author.nickname ?? "匿名讲师"}</span>
          <Link href={`/course/${course.slug}`} className="text-primary hover:underline">
            查看详情
          </Link>
        </div>
        <div className="flex items-center gap-2">
          {course.isPurchased ? (
            <Button asChild className="flex-1" variant="secondary">
              <Link href={`/course/${course.slug}/content`}>开始学习</Link>
            </Button>
          ) : (
            <Button asChild className="flex-1">
              <Link href={`/checkout?courseId=${course.id}`}>立即购买</Link>
            </Button>
          )}
          <Button asChild variant="outline">
            <Link href={`/course/${course.slug}/content`}>目录</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
