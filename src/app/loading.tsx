import { CourseGridSkeleton } from "@/components/skeletons";

export default function RootLoading() {
  return (
    <section className="container py-16">
      <div className="space-y-2 pb-6">
        <div className="h-10 w-1/2 rounded bg-muted" />
        <div className="h-4 w-1/3 rounded bg-muted" />
      </div>
      <CourseGridSkeleton />
    </section>
  );
}
