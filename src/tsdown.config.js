import { defineConfig } from 'tsdown'
import { generate } from './generate.ts'

export default defineConfig({
	entry: { index: 'index.ts' },
	unbundle: true,
	format: ['esm'],
	dts: true,
	platform: 'neutral',
	target: 'es2022',
	// legacy: also write main/module/types for bundlers without `exports` support (webpack 4)
	exports: { legacy: true },
	checks: { moduleLevelDirective: false },
	// Regenerate components/, builders/ and index.ts from schema.yaml
	hooks: { 'build:prepare': generate },
})
