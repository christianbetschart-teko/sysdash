import { cookies } from "next/headers";
import { AUTH_COOKIE, tokenProblemText, verifyJwt } from "@/lib/auth";

// GET /api/me: protected route. Valid token -> 200 with user, otherwise 401.
export async function GET() {
  const token = (await cookies()).get(AUTH_COOKIE)?.value;
  const check = await verifyJwt(token);

  if (!check.ok) {
    return Response.json({ error: tokenProblemText[check.reason], reason: check.reason }, { status: 401 });
  }
  return Response.json({ user: check.user, expiresAt: check.expiresAt });
}
