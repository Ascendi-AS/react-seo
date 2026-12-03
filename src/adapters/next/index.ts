import type { Metadata } from 'next'
import { getMetaTags, type MyPackageOptions } from '../../core/meta'
export * from '../../components'

export function withRichResults(opts?: MyPackageOptions) {
	return (metadata: Metadata = {}): Metadata => ({
		...metadata,
		other: { ...metadata.other, ...getMetaTags(opts) },
	})
}