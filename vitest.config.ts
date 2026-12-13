import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    dir: "src",
    setupFiles: ["./src/test-setup.ts"],
    fileParallelism: false,
  },
});
