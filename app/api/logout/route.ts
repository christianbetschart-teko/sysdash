import { NextResponse } from "next/server";
import { AUTH_COOKIE } from "@/lib/auth";

// POST /api/logout: deletes the cookie and sends the browser to the login page.
export async function POST(req: Request) {
  const res = NextResponse.redirect(new URL("/login", req.url), 303); // 303: follow with GET
  res.cookies.delete(AUTH_COOKIE);
  return res;
}
