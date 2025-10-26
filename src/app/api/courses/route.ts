import { NextRequest, NextResponse } from "next/server";
import { listPublishedCourses } from "@/lib/services/course-service";
import { courseListQuerySchema } from "@/lib/validators";

export async function GET(request: NextRequest) {
  const searchParams = Object.fromEntries(request.nextUrl.searchParams.entries());
  const parsed = courseListQuerySchema.safeParse(searchParams);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: {
          code: "VALIDATION_ERROR",
          message: parsed.error.errors[0]?.message ?? "参数错误",
        },
      },
      { status: 400 },
    );
  }

  const { page, pageSize, q, category, tag } = parsed.data;

  const result = await listPublishedCourses({
    page,
    pageSize,
    q,
    category,
    tag,
  });

  return NextResponse.json(result);
}
