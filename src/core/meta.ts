export interface MyPackageOptions { siteId?: string /* ... */ }

export function getMetaTags(opts: MyPackageOptions = {}): Record<string, string> {
  return { 'mypackage:site': opts.siteId ?? 'default' /* ... */ }
}