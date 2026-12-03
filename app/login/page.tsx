import Link from "next/link";
import LoginForm from "@/components/LoginForm";
import { isTokenProblem, tokenProblemText } from "@/lib/auth";

type LoginPageProps = {
  searchParams: Promise<{ reason?: string | string[] }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  // Why the user was sent here (e.g. expired token). Unknown values are ignored.
  const { reason } = await searchParams;
  const hint = isTokenProblem(reason) ? tokenProblemText[reason] : null;

  return (
    <main className="mx-auto max-w-md p-4 sm:p-8">
      <p className="mb-6">
        <Link href="/" className="text-accent underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
          Zurück zum Dashboard
        </Link>
      </p>
      <h1 className="mb-6 text-3xl font-bold text-fg">SysDash Admin</h1>

      {hint && (
        <p role="status" className="mb-4 rounded-lg bg-warn-soft px-3 py-2 text-sm text-warn">
          {hint}
        </p>
      )}

      <LoginForm />
    </main>
  );
}
