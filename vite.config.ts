import { configDefaults, defineConfig } from "vitest/config";

export default defineConfig({
  build: {
    outDir: "dist",
    rolldownOptions: {
      input: {
        main: "./index.html",
      },
    },
  },
  server: {
    open: true,
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./tests/setup.ts"],
    exclude: [...configDefaults.exclude, "**/tests/e2e/**"],
  },
});
