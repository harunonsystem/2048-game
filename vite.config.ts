import { execFileSync } from "node:child_process";

import { configDefaults, defineConfig } from "vitest/config";

function isWorkersBuildsPreview(): boolean {
  if (process.env.WORKERS_CI !== "1") return false;

  const branch = process.env.WORKERS_CI_BRANCH;
  // Fail closed when the documented branch variable is missing; otherwise the PR gate degrades to build-only.
  if (!branch) throw new Error("WORKERS_CI_BRANCH is required in Workers Builds");
  return branch !== "main";
}

function runWorkersBuildsPreviewValidation(): void {
  if (!isWorkersBuildsPreview()) return;

  // vite build sets NODE_ENV=production, which would leak into the tests and disable dev-only behavior.
  const steps = [
    ["pnpm", ["typecheck"], {}],
    ["pnpm", ["test:run"], { NODE_ENV: "test" }],
  ] as const;

  for (const [command, args, extraEnv] of steps) {
    execFileSync(command, args, { stdio: "inherit", env: { ...process.env, ...extraEnv } });
  }
}

export default defineConfig({
  plugins: [
    {
      name: "workers-builds-preview-validation",
      apply: "build",
      closeBundle() {
        // Workers Builds preview checks are the independent PR gate. Production builds do not repeat these checks.
        runWorkersBuildsPreviewValidation();
      },
    },
  ],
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
