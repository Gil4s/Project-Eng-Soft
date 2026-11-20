import { defineConfig } from "vitest/config";

// Testes unitários de todo o monorepo. Para testar componente React, comece o arquivo com
// `// @vitest-environment jsdom`.
export default defineConfig({
  test: {
    include: ["packages/**/src/**/*.test.ts", "apps/**/src/**/*.test.{ts,tsx}"],
    environment: "node",
  },
});
