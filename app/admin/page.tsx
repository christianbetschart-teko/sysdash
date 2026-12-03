import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AUTH_COOKIE, verifyJwt } from "@/lib/auth";

// Depends on the cookie of each request, never prerender.
export const dynamic = "force-dynamic";

// Protected page: only rendered with a valid token.
export default async function AdminPage() {
  const token = (await cookies()).get(AUTH_COOKIE)?.value;
  const check = await verifyJwt(token);

  // No or invalid token: back to login, with the reason.
  if (!check.ok) redirect(`/login?reason=${check.reason}`);

  const expires = new Date(check.expiresAt * 1000).toLocaleTimeString("de-CH", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Zurich",
  });

  return (
    <main className="mx-auto max-w-2xl p-4 sm:p-8">
      <p className="mb-6">
        <Link href="/" className="text-accent underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
          Zurück zum Dashboard
        </Link>
      </p>
      <h1 className="mb-6 text-3xl font-bold text-fg">SysDash Admin</h1>

      <section className="rounded-xl bg-raised p-4" aria-labelledby="session-title">
        <h2 id="session-title" className="mb-3 text-xl font-semibold text-fg">Geschützter Bereich</h2>
        <p className="text-fg">
          Angemeldet als <strong>{check.user}</strong>.
        </p>
        <p className="mt-1 text-sm text-muted">Sitzung gültig bis {expires} Uhr.</p>
        <p className="mt-3 text-sm text-muted">
          Diese Seite wird nur mit einem gültigen JWT angezeigt. Das Token liegt im httpOnly-Cookie
          „{AUTH_COOKIE}“ und ist für JavaScript im Browser nicht lesbar.
        </p>

        <form action="/api/logout" method="post" className="mt-4">
          <button
            type="submit"
            className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-page hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fg"
          >
            Abmelden
          </button>
        </form>
      </section>
    </main>
  );
}
