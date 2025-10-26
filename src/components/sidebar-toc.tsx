import Link from "next/link";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

export type TocItem = {
  title: string;
  slug: string;
  position: number;
  isFreePreview: boolean;
};

interface SidebarTocProps {
  courseSlug: string;
  items: TocItem[];
  activeSlug?: string;
  canAccessAll?: boolean;
  className?: string;
}

export function SidebarToc({
  courseSlug,
  items,
  activeSlug,
  canAccessAll,
  className,
}: SidebarTocProps) {
  return (
    <aside className={cn("space-y-4", className)}>
      <h3 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
        课程章节
      </h3>
      <div className="flex flex-col gap-1">
        {items.map((item) => {
          const isActive = item.slug === activeSlug;
          const isUnlocked = canAccessAll || item.isFreePreview;
          return (
            <Link
              key={item.slug}
              href={`/course/${courseSlug}/read/${item.slug}`}
              className={cn(
                "flex items-center justify-between rounded-md px-3 py-2 text-sm transition",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "hover:bg-muted",
                !isUnlocked &&
                  !isActive &&
                  "pointer-events-none cursor-not-allowed opacity-60",
              )}
              prefetch={false}
            >
              <span className="flex-1 truncate font-medium">{item.title}</span>
              {item.isFreePreview ? (
                <Badge variant={isActive ? "secondary" : "outline"}>试读</Badge>
              ) : null}
            </Link>
          );
        })}
      </div>
    </aside>
  );
}
