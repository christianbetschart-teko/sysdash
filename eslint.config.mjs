// ESLint flat config (ESLint 9): Next.js rules incl. Core Web Vitals and TypeScript.
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  // generated or built files are not linted
  globalIgnores([".next/**", ".vercel/**", "playwright-report/**", "test-results/**", "out/**", "build/**", "next-env.d.ts"]),
]);
