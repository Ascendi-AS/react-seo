import { defineConfig } from 'tsdown'

export default defineConfig({
	entry: {
		index: 'components/index.tsx',
	},
	unbundle: true,
	format: ['esm'],
	dts: true,
	platform: 'neutral',
	target: 'es2022',
	exports: true,
	checks: { moduleLevelDirective: false },
})