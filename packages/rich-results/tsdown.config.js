import { defineConfig } from 'tsdown'
import { generate } from './generate.ts'

export default defineConfig({
	entry: { index: 'index.ts' },
	unbundle: true,
	format: ['esm'],
	dts: true,
	platform: 'neutral',
	target: 'es2022',
	exports: { legacy: true }, // webpack 4 support
	checks: { moduleLevelDirective: false },
	hooks: { 'build:prepare': () => generate() },
})
