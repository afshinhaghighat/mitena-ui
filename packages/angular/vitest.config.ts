import { defineConfig } from "vitest/config";

// Tests run against the ngc build in dist/ (run `pnpm build` first), the same
// partial-compiled code that ships to npm.
export default defineConfig({
  test: { environment: "jsdom", setupFiles: ["./test/setup.ts"] },
});
