import { SignJWT, jwtVerify, errors } from "jose";

// Name of the httpOnly cookie that carries the JWT.
export const AUTH_COOKIE = "sysdash_token";
// Token lifetime: 1 hour.
export const TOKEN_TTL_SECONDS = 60 * 60;

export type Credentials = { user: string; pass: string };

// Result of a token check. Union: every caller must handle each case.
export type TokenCheck =
  | { ok: true; user: string; expiresAt: number }
  | { ok: false; reason: TokenProblem };

export type TokenProblem = "missing" | "invalid" | "expired" | "no-secret";

// Text per problem. Record<TokenProblem, ...> forces every case to be listed.
export const tokenProblemText: Record<TokenProblem, string> = {
  missing: "Bitte melde dich an.",
  invalid: "Dein Token ist ungültig. Bitte melde dich neu an.",
  expired: "Deine Sitzung ist abgelaufen. Bitte melde dich neu an.",
  "no-secret": "Login ist auf dem Server nicht konfiguriert.",
};

// Type guard for the ?reason= query param on the login page.
export function isTokenProblem(v: unknown): v is TokenProblem {
  return typeof v === "string" && v in tokenProblemText;
}

// Pure function: reads user and password from an unknown request body.
// Returns null if anything is missing or has the wrong type.
export function parseCredentials(body: unknown): Credentials | null {
  if (typeof body !== "object" || body === null) return null;
  const raw = body as { user?: unknown; pass?: unknown };
  if (typeof raw.user !== "string" || typeof raw.pass !== "string") return null;
  const user = raw.user.trim();
  if (user.length === 0 || user.length > 50 || raw.pass.length === 0 || raw.pass.length > 200) return null;
  return { user, pass: raw.pass };
}

// Pure function: static comparison with the expected credentials.
export function credentialsMatch(given: Credentials, expected: Credentials): boolean {
  return given.user === expected.user && given.pass === expected.pass;
}

// Secret from the environment (server only). At least 32 characters for HS256.
function getSecret(): Uint8Array | null {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) return null;
  return new TextEncoder().encode(secret);
}

// Signs a JWT with the user as subject ("sub"). Runs only on the server.
export async function signJwt(user: string): Promise<string> {
  const secret = getSecret();
  if (!secret) throw new Error("JWT_SECRET is missing or shorter than 32 characters");
  return new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setSubject(user)
    .setIssuedAt()
    .setExpirationTime(`${TOKEN_TTL_SECONDS}s`)
    .sign(secret);
}

// Checks signature and expiry. Never throws: every problem becomes { ok: false }.
export async function verifyJwt(token: string | undefined): Promise<TokenCheck> {
  if (!token) return { ok: false, reason: "missing" };
  const secret = getSecret();
  if (!secret) return { ok: false, reason: "no-secret" };

  try {
    // Only accept HS256, so a token with alg "none" or another algorithm is rejected.
    const { payload } = await jwtVerify(token, secret, { algorithms: ["HS256"] });
    if (typeof payload.sub !== "string" || typeof payload.exp !== "number") {
      return { ok: false, reason: "invalid" };
    }
    return { ok: true, user: payload.sub, expiresAt: payload.exp };
  } catch (err) {
    if (err instanceof errors.JWTExpired) return { ok: false, reason: "expired" };
    return { ok: false, reason: "invalid" };
  }
}
