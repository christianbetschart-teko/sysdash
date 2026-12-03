import { cookies } from "next/headers";
import {
  AUTH_COOKIE,
  TOKEN_TTL_SECONDS,
  credentialsMatch,
  parseCredentials,
  signJwt,
} from "@/lib/auth";

// Static user for this exercise. The password comes from the server environment only.
const USER = "admin";

// POST /api/login: compares the credentials and sets the JWT as httpOnly cookie.
// Comparing and signing happen only here on the server.
export async function POST(req: Request) {
  const pass = process.env.APP_PASSWORD;
  if (!pass) {
    console.error("Login: APP_PASSWORD is not set");
    return Response.json({ error: "Login ist auf dem Server nicht konfiguriert." }, { status: 500 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Ungültiges JSON" }, { status: 400 });
  }

  const creds = parseCredentials(body);
  if (!creds) {
    return Response.json({ error: "Benutzer und Passwort sind erforderlich." }, { status: 400 });
  }

  // Same message for wrong user and wrong password: do not reveal which one was wrong.
  if (!credentialsMatch(creds, { user: USER, pass })) {
    return Response.json({ error: "Benutzer oder Passwort falsch." }, { status: 401 });
  }

  let token: string;
  try {
    token = await signJwt(creds.user);
  } catch (err) {
    console.error("Login: signing failed", err instanceof Error ? err.message : err);
    return Response.json({ error: "Login ist auf dem Server nicht konfiguriert." }, { status: 500 });
  }

  // httpOnly: JavaScript in the browser (document.cookie) cannot read the token.
  (await cookies()).set(AUTH_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: TOKEN_TTL_SECONDS,
  });

  // The token itself is not sent in the body, only in the cookie.
  return Response.json({ user: creds.user });
}
