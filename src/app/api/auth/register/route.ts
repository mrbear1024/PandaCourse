import { NextRequest, NextResponse } from "next/server";
import { registerSchema } from "@/lib/auth";
import { AppError, jsonError } from "@/lib/errors";
import { getClientIp } from "@/lib/http";
import { getClientKey, hitRateLimit } from "@/lib/rate-limit";
import { registerUser } from "@/lib/services/user-service";

const WINDOW_MS = 60 * 1000;
const LIMIT = 10;

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const rateResult = hitRateLimit(
    getClientKey(ip, "auth-register"),
    LIMIT,
    WINDOW_MS,
  );

  if (!rateResult.success) {
    return NextResponse.json(
      {
        error: {
          code: "RATE_LIMITED",
          message: "请求过于频繁，请稍后再试。",
        },
      },
      { status: 429 },
    );
  }

  try {
    const payload = await request.json();
    const parsed = registerSchema.safeParse(payload);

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

    const user = await registerUser(parsed.data);

    return NextResponse.json(
      {
        user: {
          id: user.id,
          email: user.email,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof AppError) {
      return jsonError(error);
    }
    return jsonError(error as Error);
  }
}
