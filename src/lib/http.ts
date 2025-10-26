import { NextRequest } from "next/server";

export function getClientIp(request: NextRequest) {
  return (
    request.headers.get("x-forwarded-for")?.split(",").shift()?.trim() ??
    request.headers.get("x-real-ip") ??
    request.ip ??
    "unknown"
  );
}

export async function readJson<T>(request: NextRequest) {
  const body = await request.json();
  return body as T;
}
