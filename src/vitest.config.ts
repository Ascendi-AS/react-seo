import { defineConfig } from "vitest/config";

export default defineConfig({
	test: {
		dir: "tests",
		// Generates components/, builders/ and index.ts before any test file is loaded
		globalSetup: ["tests/setup.ts"],
		// Type tests (*.test-d.ts[x]) are also checked by `pnpm typecheck`
		typecheck: { enabled: true },
	},
});
