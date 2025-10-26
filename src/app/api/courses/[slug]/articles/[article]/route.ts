import { NextRequest, NextResponse } from "next/server";
import { canReadArticle } from "@/lib/acl";
import { jsonError } from "@/lib/errors";
import { getCurrentUser } from "@/lib/auth";
import {
  getCourseArticleBySlug,
  getUserEnrollment,
} from "@/lib/services/course-service";

export async function GET(
  _request: NextRequest,
  { params }: { params: { slug: string; article: string } },
) {
  try {
    const result = await getCourseArticleBySlug(
      params.slug,
      params.article,
    );

    if (!result) {
      return NextResponse.json(
        {
          error: {
            code: "NOT_FOUND",
            message: "章节不存在",
          },
        },
        { status: 404 },
      );
    }

    const currentUser = await getCurrentUser();
    const enrollment = currentUser
      ? await getUserEnrollment(currentUser.id, result.article.course.id)
      : null;

    const isAccessible = canReadArticle({
      user: currentUser,
      course: result.article.course,
      article: result.article,
      enrollment,
    });

    if (!isAccessible) {
      return NextResponse.json(
        {
          error: {
            code: "ACL_403",
            message: "请先购买课程后再学习该章节",
          },
        },
        { status: 403 },
      );
    }

    return NextResponse.json({
      article: {
        id: result.article.id,
        title: result.article.title,
        slug: result.article.slug,
        contentMdx: result.article.contentMdx,
        videoUrl: result.article.videoUrl,
        position: result.article.position,
        isFreePreview: result.article.isFreePreview,
      },
      course: {
        id: result.article.course.id,
        name: result.article.course.name,
        slug: result.article.course.slug,
      },
      previous: result.previous,
      next: result.next,
    });
  } catch (error) {
    return jsonError(error as Error);
  }
}
