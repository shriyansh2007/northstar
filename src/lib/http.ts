import { NextResponse } from "next/server";
export function errorResponse(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}
export function getClientIp(request: Request) {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}
