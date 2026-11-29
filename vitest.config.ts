import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vitest/config";

// Testes unitários de todo o monorepo. Para testar componente React, comece o arquivo com
// `// @vitest-environment jsdom`.
export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: "shared",
          include: ["packages/**/src/**/*.test.ts"],
          environment: "node",
        },
      },
      {
        resolve: {
          alias: { "@": fileURLToPath(new URL("./apps/desktop/src", import.meta.url)) },
        },
        test: {
          name: "desktop",
          include: ["apps/desktop/src/**/*.test.{ts,tsx}"],
          environment: "node",
        },
      },
      {
        resolve: {
          alias: { "@": fileURLToPath(new URL("./apps/portal/src", import.meta.url)) },
        },
        test: {
          name: "portal",
          include: ["apps/portal/src/**/*.test.{ts,tsx}"],
          environment: "node",
        },
      },
    ],
  },
});
