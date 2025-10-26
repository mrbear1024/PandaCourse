import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ChevronLeft, ChevronRight, Video } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { canReadArticle } from "@/lib/acl";
import {
  getCourseArticleBySlug,
  getUserEnrollment,
} from "@/lib/services/course-service";
import { MarkdownContent } from "@/components/markdown-renderer";
import { SidebarToc } from "@/components/sidebar-toc";
import { Button } from "@/components/ui/button";

interface ArticlePageProps {
  params: { slug: string; article: string };
}

export default async function ArticleReadPage({ params }: ArticlePageProps) {
  const data = await getCourseArticleBySlug(params.slug, params.article);
  if (!data) {
    notFound();
  }

  const user = await getCurrentUser();
  const enrollment = user
    ? await getUserEnrollment(user.id, data.article.course.id)
    : null;

  const accessible = canReadArticle({
    user,
    course: data.article.course,
    article: data.article,
    enrollment,
  });

  if (!accessible) {
    redirect(`/course/${params.slug}`);
  }

  const canAccessAll = Boolean(enrollment) || data.article.course.isFree;

  const tocItems = data.tocSource.map((item) => ({
    title: item.title,
    slug: item.slug,
    position: item.position,
    isFreePreview: item.isFreePreview,
  }));

  return (
    <div className="container grid gap-10 pb-24 pt-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(280px,0.9fr)]">
      <article className="space-y-10">
        <header className="space-y-3 border-b border-border/70 pb-6">
          <span className="text-xs uppercase tracking-widest text-muted-foreground">
            章节 {data.article.position}
          </span>
          <h1 className="text-3xl font-semibold leading-tight">
            {data.article.title}
          </h1>
        </header>
        {data.article.videoUrl ? (
          <div className="relative aspect-video overflow-hidden rounded-2xl border border-border/80 bg-black">
            <iframe
              src={data.article.videoUrl}
              className="h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              title={data.article.title}
            />
          </div>
        ) : null}
        <MarkdownContent source={data.article.contentMdx} />
        <footer className="flex items-center justify-between border-t border-border/70 pt-6">
          {data.previous ? (
            <Button asChild variant="ghost" className="gap-2">
              <Link href={`/course/${params.slug}/read/${data.previous.slug}`}>
                <ChevronLeft className="h-4 w-4" />
                上一章
              </Link>
            </Button>
          ) : (
            <span className="text-xs text-muted-foreground">已经是第一章</span>
          )}
          {data.next ? (
            <Button asChild variant="ghost" className="gap-2">
              <Link href={`/course/${params.slug}/read/${data.next.slug}`}>
                下一章
                <ChevronRight className="h-4 w-4" />
              </Link>
            </Button>
          ) : (
            <span className="text-xs text-muted-foreground">课程结束 🎉</span>
          )}
        </footer>
      </article>
      <div className="space-y-6">
        <SidebarToc
          courseSlug={params.slug}
          items={tocItems}
          activeSlug={params.article}
          canAccessAll={canAccessAll}
          className="sticky top-24"
        />
        <div className="rounded-2xl border border-border/80 bg-card p-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2 text-foreground">
            <Video className="h-4 w-4" />
            学习提示
          </div>
          <p className="mt-2">
            记得标记自己的学习进度，并定期复盘所学内容，巩固知识体系。
          </p>
        </div>
      </div>
    </div>
  );
}
