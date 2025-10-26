import type { NextAuthOptions, Session } from "next-auth";
import { getServerSession } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { compare, hash } from "bcrypt";
import { z } from "zod";
import { prisma } from "@/lib/db";
import type { UserRole } from "@prisma/client";
import { isDatabaseAvailable } from "@/lib/env";

const emailSchema = z
  .string()
  .email()
  .transform((value) => value.trim().toLowerCase());

export const registerSchema = z
  .object({
    email: emailSchema,
    password: z
      .string()
      .min(8)
      .regex(/[A-Za-z]/, "密码需包含字母")
      .regex(/\d/, "密码需包含数字"),
    nickname: z.string().trim().min(1).max(50).optional(),
  })
  .strict();

export const loginSchema = z
  .object({
    email: emailSchema,
    password: z.string().min(8),
  })
  .strict();

type AuthUser = {
  id: string;
  email: string;
  nickname: string | null;
  role: UserRole;
};

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export async function verifyCredentials(email: string, password: string) {
  if (!isDatabaseAvailable()) {
    return null;
  }
  const normalizedEmail = normalizeEmail(email);
  const user = await prisma.user.findFirst({
    where: {
      email: normalizedEmail,
      deletedAt: null,
    },
  });

  if (!user) return null;

  const isValid = await compare(password, user.passwordHash);
  if (!isValid) return null;

  return {
    id: user.id,
    email: user.email,
    nickname: user.nickname,
    role: user.role,
  } satisfies AuthUser;
}

export const authOptions: NextAuthOptions = {
  session: {
    strategy: "jwt",
  },
  secret: process.env.NEXTAUTH_SECRET,
  pages: {
    signIn: "/auth/login",
  },
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(rawCredentials) {
        const parsed = loginSchema.safeParse({
          email: rawCredentials?.email,
          password: rawCredentials?.password,
        });
        if (!parsed.success) {
          console.warn("[auth] credentials validation failed", parsed.error.flatten());
          return null;
        }
        const user = await verifyCredentials(
          parsed.data.email,
          parsed.data.password,
        );
        if (!user) {
          console.warn(
            "[auth] credentials invalid for",
            parsed.data.email,
          );
        }
        return user;
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as AuthUser).role;
        token.nickname = (user as AuthUser).nickname;
        token.email = (user as AuthUser).email;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as UserRole;
        session.user.nickname = (token.nickname as string | null) ?? null;
        session.user.email = (token.email as string) ?? session.user.email ?? "";
      }
      return session;
    },
  },
  events: {
    async signIn(message) {
      console.log("[auth] signIn event", message.user?.email);
    },
  },
};

export async function getAuthSession() {
  return getServerSession(authOptions);
}

export type AppSession = Session & {
  user?: Session["user"] & {
    id: string;
    role: UserRole;
    nickname: string | null;
  };
};

export async function getCurrentUser() {
  const session = (await getAuthSession()) as AppSession | null;
  if (!session?.user) {
    return null;
  }
  return {
    id: session.user.id,
    email: session.user.email ?? "",
    nickname: session.user.nickname,
    role: session.user.role,
  };
}

export async function hashPassword(password: string) {
  return hash(password, 10);
}
