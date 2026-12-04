import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { JsonLd } from "../core/schema";
import { serializeJsonLd } from "../core/sanitize";
import { Article, Breadcrumb, listItem, person } from "../index";
import { jsonLd } from "./helpers";

const nasty = {
	breakout: "</script><script>alert(1)</script>",
	comment: "<!-- <script>",
	entities: `Tom & "Jerry" > 'Spike'`,
	separators: "line\u2028paragraph\u2029end",
	unicode: "Blåbærsyltetøy 🫐",
};

describe("serializeJsonLd", () => {
	it("leaves no characters that can end the script or confuse the HTML parser", () => {
		expect(serializeJsonLd(nasty)).not.toMatch(/[<>&\u2028\u2029]/);
	});

	it("still parses back to the original data", () => {
		expect(JSON.parse(serializeJsonLd(nasty))).toEqual(nasty);
	});
});

describe("JsonLd (server rendered)", () => {
	it("cannot be broken out of by its data", () => {
		const html = renderToStaticMarkup(<JsonLd data={nasty} />);
		expect(html.match(/<script/g)).toHaveLength(1);
		expect(html.match(/<\/script>/g)).toHaveLength(1);
		expect(jsonLd(<JsonLd data={nasty} />)).toEqual(nasty);
	});

	it("does not HTML-escape the JSON", () => {
		const html = renderToStaticMarkup(<JsonLd data={{ quote: `"`, apostrophe: "'" }} />);
		expect(html).toBe(`<script type="application/ld+json">{"quote":"\\"","apostrophe":"'"}</script>`);
	});
});

describe("components", () => {
	it("drops undefined props and keeps nested objects and arrays", () => {
		expect(
			jsonLd(
				<Article
					headline="Hello"
					image={undefined}
					author={[person({ name: "Ada" }), person({ name: "Grace", url: undefined })]}
				/>,
			),
		).toEqual({
			"@context": "https://schema.org",
			"@type": "Article",
			headline: "Hello",
			author: [
				{ "@type": "Person", name: "Ada" },
				{ "@type": "Person", name: "Grace" },
			],
		});
	});

	it("composes with builders", () => {
		expect(
			jsonLd(
				<Breadcrumb
					itemListElement={[
						listItem({ position: 1, name: "Home", item: "https://example.com/" }),
						listItem({ position: 2, name: "Blog" }),
					]}
				/>,
			),
		).toEqual({
			"@context": "https://schema.org",
			"@type": "BreadcrumbList",
			itemListElement: [
				{ "@type": "ListItem", position: 1, name: "Home", item: "https://example.com/" },
				{ "@type": "ListItem", position: 2, name: "Blog" },
			],
		});
	});
});

describe("@context and @type", () => {
	// e.g. data from a CMS, spread into a component without types
	const untyped = JSON.parse(`{ "@context": "https://evil.example", "@type": "Evil", "headline": "Hi" }`);

	it("cannot be overridden by untyped props on a component", () => {
		const data = jsonLd(<Article {...untyped} />) as Record<string, unknown>;
		expect(data).toEqual({ "@context": "https://schema.org", "@type": "Article", headline: "Hi" });
		expect(Object.keys(data).slice(0, 2)).toEqual(["@context", "@type"]);
	});

	it("cannot be overridden by untyped props on a builder", () => {
		expect(person({ ...untyped, name: "Ada" })["@type"]).toBe("Person");
	});
});
