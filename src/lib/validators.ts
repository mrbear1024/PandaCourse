import { z } from "zod";

export const paginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().positive().max(100).default(12),
});

export const courseListQuerySchema = paginationSchema.extend({
  q: z.string().trim().max(120).optional(),
  category: z.string().trim().max(60).optional(),
  tag: z.string().trim().max(60).optional(),
  status: z.string().trim().optional(),
  visibility: z.string().trim().optional(),
});

export const registerBodySchema = z.object({
  email: z.string().email(),
  password: z.string(),
  nickname: z.string().optional(),
});

export const loginBodySchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

export const checkoutCreateSchema = z.object({
  courseId: z.string().min(1),
  provider: z.enum(["MOCK", "WECHAT", "ALIPAY", "STRIPE"]),
  idempotencyKey: z.string().optional(),
});

export const checkoutConfirmSchema = z.object({
  orderId: z.string().min(1),
  providerResult: z.unknown().optional(),
});
