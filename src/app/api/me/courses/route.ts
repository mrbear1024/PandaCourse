import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { jsonError } from "@/lib/errors";
import { listPurchasedCourses } from "@/lib/services/course-service";

export async function GET(_request: NextRequest) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        {
          error: {
            code: "AUTH_401",
            message: "请先登录",
          },
        },
        { status: 401 },
      );
    }

    const items = await listPurchasedCourses(user.id);

    return NextResponse.json({ items });
  } catch (error) {
    return jsonError(error as Error);
  }
}
