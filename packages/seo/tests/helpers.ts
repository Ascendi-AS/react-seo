import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

/** Render an element to HTML, assert it is exactly one JSON-LD script, and parse its payload */
export function jsonLd(element: ReactElement): unknown {
	const html = renderToStaticMarkup(element);
	const match = /^<script type="application\/ld\+json">([^<]*)<\/script>$/.exec(html);
	if (!match) throw new Error(`Expected a single JSON-LD script, got: ${html}`);
	return JSON.parse(match[1]);
}
