import { CourseCard, type CourseCardData } from "@/components/course-card";

interface CourseGridProps {
  courses: CourseCardData[];
}

export function CourseGrid({ courses }: CourseGridProps) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {courses.map((course) => (
        <CourseCard key={course.id} course={course} />
      ))}
    </div>
  );
}
