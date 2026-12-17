import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    // same shortcut as in tsconfig.json: "@/lib/status" -> "./lib/status"
    alias: { "@": fileURLToPath(new URL("./", import.meta.url)) },
  },
  test: {
    environment: "node", // pure functions only, no browser needed
    include: ["**/*.test.ts"],
    exclude: ["node_modules/**", ".next/**", ".vercel/**"],
  },
});
