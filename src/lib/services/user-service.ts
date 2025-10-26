import { UserRole } from "@prisma/client";
import { AppError } from "@/lib/errors";
import { prisma } from "@/lib/db";
import { hashPassword } from "@/lib/auth";
import { isDatabaseAvailable } from "@/lib/env";

export async function findUserByEmail(email: string) {
  if (!isDatabaseAvailable()) {
    return null;
  }
  const normalizedEmail = email.trim().toLowerCase();
  return prisma.user.findFirst({
    where: { email: normalizedEmail, deletedAt: null },
  });
}

export async function registerUser({
  email,
  password,
  nickname,
}: {
  email: string;
  password: string;
  nickname?: string | null;
}) {
  if (!isDatabaseAvailable()) {
    throw new AppError(
      "DATABASE_UNCONFIGURED",
      "尚未配置数据库连接，暂无法注册新用户。",
      503,
    );
  }
  const normalizedEmail = email.trim().toLowerCase();
  const existing = await findUserByEmail(normalizedEmail);
  if (existing) {
    throw new AppError("AUTH_CONFLICT", "该邮箱已注册，请直接登录。", 409);
  }

  const baseNickname =
    nickname?.trim() && nickname.trim().length > 0
      ? nickname.trim()
      : normalizedEmail.split("@")[0] ?? "学员";
  const resolvedNickname = baseNickname.slice(0, 50);
  const passwordHash = await hashPassword(password);

  const sanitizedUserNameBase = resolvedNickname
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "")
    .slice(0, 24);

  let uniqueUserName: string | null = sanitizedUserNameBase || null;
  if (uniqueUserName) {
    let attempt = 0;
    let collision = false;
    while (attempt < 5) {
      const existingUserName = await prisma.user.findUnique({
        where: { userName: uniqueUserName },
      });
      if (!existingUserName) {
        collision = false;
        break;
      }
      collision = true;
      attempt += 1;
      uniqueUserName = `${sanitizedUserNameBase}-${attempt}`;
    }

    if (collision) {
      const suffix = Math.random().toString(36).slice(2, 6);
      uniqueUserName = `${sanitizedUserNameBase}-${suffix}`;
    }
  }

  return prisma.user.create({
    data: {
      email: normalizedEmail,
      nickname: resolvedNickname,
      userName: uniqueUserName,
      passwordHash,
      role: UserRole.USER,
    },
  });
}
