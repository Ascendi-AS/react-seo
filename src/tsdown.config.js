import { defineConfig } from 'tsdown'

export default defineConfig({
	entry: {
		index: 'adapters/react/index.tsx',
		next: 'adapters/next/index.ts',
	},
	unbundle: true,
	format: ['esm'],
	dts: true,
	platform: 'neutral',
	target: 'es2022',
	exports: true,
	checks: { moduleLevelDirective: false },
})