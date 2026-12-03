"use client";

import { useState, type SyntheticEvent } from "react";
import { useRouter } from "next/navigation";

export default function LoginForm() {
  const router = useRouter();
  // Controlled inputs: one state per field.
  const [user, setUser] = useState("admin");
  const [pass, setPass] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setBusy(true);

    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user, pass }),
      });
      if (!res.ok) {
        const data: unknown = await res.json().catch(() => null);
        const msg =
          typeof data === "object" && data !== null && "error" in data && typeof data.error === "string"
            ? data.error
            : `Serverfehler (${res.status})`;
        throw new Error(msg);
      }
      // The browser stored the httpOnly cookie on its own. Go to the protected page.
      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unbekannter Fehler");
      setPass("");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-xl bg-raised p-4" aria-labelledby="login-title">
      <h2 id="login-title" className="mb-3 text-xl font-semibold text-fg">Anmelden</h2>

      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-1">
          <label htmlFor="login-user" className="text-sm text-muted">Benutzer</label>
          <input
            id="login-user"
            value={user}
            onChange={(e) => setUser(e.target.value)}
            required
            autoComplete="username"
            className="rounded-lg bg-surface px-3 py-2 text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="login-pass" className="text-sm text-muted">Passwort</label>
          <input
            id="login-pass"
            type="password"
            value={pass}
            onChange={(e) => setPass(e.target.value)}
            required
            autoComplete="current-password"
            className="rounded-lg bg-surface px-3 py-2 text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          />
        </div>

        <button
          type="submit"
          disabled={busy}
          className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-page hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fg disabled:opacity-50"
        >
          {busy ? "Prüft…" : "Anmelden"}
        </button>
      </div>

      {error && (
        <p role="alert" className="mt-3 rounded-lg bg-crit-soft px-3 py-2 text-sm text-crit">
          {error}
        </p>
      )}
    </form>
  );
}
