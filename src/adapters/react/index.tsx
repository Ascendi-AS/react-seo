import type { JSX } from 'react/jsx-runtime'
import { getMetaTags, type MyPackageOptions } from '../../core/meta'
export * from '../../components'

export function MyPackageMeta(props: MyPackageOptions): JSX.Element[] {
	return Object.entries(getMetaTags(props)).map(([name, content]) => (
		<meta key={name} name={name} content={content} />
	))
}