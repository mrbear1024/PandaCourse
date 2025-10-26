import { compileArticleMdx } from "@/lib/mdx";
import { Suspense } from "react";

interface MarkdownRendererProps {
  source: string;
}

export async function MarkdownRenderer({ source }: MarkdownRendererProps) {
  const { content } = await compileArticleMdx(source);
  return <article className="prose prose-neutral max-w-none dark:prose-invert">{content}</article>;
}

export function MarkdownRendererSkeleton() {
  return (
    <div className="space-y-4">
      <div className="h-6 w-1/2 animate-pulse rounded bg-muted" />
      <div className="space-y-2">
        <div className="h-4 w-full animate-pulse rounded bg-muted" />
        <div className="h-4 w-5/6 animate-pulse rounded bg-muted" />
        <div className="h-4 w-2/3 animate-pulse rounded bg-muted" />
      </div>
    </div>
  );
}

export function MarkdownContent({ source }: MarkdownRendererProps) {
  return (
    <Suspense fallback={<MarkdownRendererSkeleton />}>
      {/* @ts-expect-error Async Server Component */}
      <MarkdownRenderer source={source} />
    </Suspense>
  );
}
