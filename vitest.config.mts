import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    // same shortcut as in tsconfig.json: "@/lib/status" -> "./lib/status"
    alias: { "@": fileURLToPath(new URL("./", import.meta.url)) },
  },
  test: {
    environment: "node", // component tests (*.test.tsx) switch to jsdom in their first line
    include: ["**/*.test.{ts,tsx}"],
    exclude: ["node_modules/**", ".next/**", ".vercel/**"],
  },
});
