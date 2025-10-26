import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { listPurchasedCourses } from "@/lib/services/course-service";
import { CourseGrid } from "@/components/course-grid";
import { CourseCardData } from "@/components/course-card";
import { EmptyState } from "@/components/empty-state";

export default async function MyCoursesPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/auth/login?next=/me/courses");
  }

  const courses = await listPurchasedCourses(user.id);

  if (courses.length === 0) {
    return (
      <section className="container py-16">
        <EmptyState
          title="暂未购买课程"
          description="浏览课程列表，挑选一门你感兴趣的内容开启学习。"
          action={{ label: "浏览课程", href: "/" }}
        />
      </section>
    );
  }

  return (
    <section className="container py-16">
      <div className="space-y-2 pb-8">
        <h1 className="text-3xl font-semibold">我的课程</h1>
        <p className="text-sm text-muted-foreground">
          已经解锁的课程会出现在这里，随时继续学习。
        </p>
      </div>
      <CourseGrid courses={courses as CourseCardData[]} />
    </section>
  );
}
