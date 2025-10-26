import { PrismaClient } from "@prisma/client";
import { isDatabaseAvailable } from "@/lib/env";

type GlobalPrisma = typeof globalThis & { prisma?: PrismaClient };

const globalForPrisma = globalThis as GlobalPrisma;

let prismaClient: PrismaClient | undefined;

if (isDatabaseAvailable()) {
  prismaClient =
    globalForPrisma.prisma ??
    new PrismaClient({
      log:
        process.env.NODE_ENV === "development"
          ? ["query", "error", "warn"]
          : ["error"],
    });

  if (process.env.NODE_ENV !== "production") {
    globalForPrisma.prisma = prismaClient;
  }
}

export const prisma = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    if (!prismaClient) {
      throw new Error(
        "Prisma client is unavailable because DATABASE_URL is not configured.",
      );
    }

    const value = (prismaClient as any)[prop];
    return typeof value === "function" ? value.bind(prismaClient) : value;
  },
});
