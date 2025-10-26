import { NextRequest, NextResponse } from "next/server";
import { canViewCourse } from "@/lib/acl";
import { jsonError } from "@/lib/errors";
import { getCurrentUser } from "@/lib/auth";
import {
  getCourseDetailBySlug,
  getUserEnrollment,
} from "@/lib/services/course-service";

export async function GET(
  _request: NextRequest,
  { params }: { params: { slug: string } },
) {
  try {
    const result = await getCourseDetailBySlug(params.slug);

    if (!result) {
      return NextResponse.json(
        {
          error: {
            code: "NOT_FOUND",
            message: "课程不存在或已下架",
          },
        },
        { status: 404 },
      );
    }

    const currentUser = await getCurrentUser();

    if (!canViewCourse(result.course, currentUser)) {
      return NextResponse.json(
        {
          error: {
            code: "ACL_403",
            message: "无权访问该课程",
          },
        },
        { status: 403 },
      );
    }

    const enrollment = currentUser
      ? await getUserEnrollment(currentUser.id, result.course.id)
      : null;

    return NextResponse.json({
      course: result.course,
      articles: result.articles,
      isPurchased: Boolean(enrollment) || result.course.isFree,
    });
  } catch (error) {
    return jsonError(error as Error);
  }
}
