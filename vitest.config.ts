import { defineConfig, configDefaults } from "vitest/config"

export default defineConfig({
  test: {
    globals: true, // which will test all the files which we have
    environment: "node",
    setupFiles: ["test/setup.ts"],
    testTimeout: 10000,
    exclude: [...configDefaults.exclude, "dist/**"],
  },
})
