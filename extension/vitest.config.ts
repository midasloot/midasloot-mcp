import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const EXT_ROOT = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  root: EXT_ROOT,
  test: {
    include: ["tests/**/*.test.ts"],
    environment: "node",
    globals: false,
  },
});
