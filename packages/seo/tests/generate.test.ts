import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { afterEach, describe, expect, it } from "vitest";
import { generate, renderSchema } from "../generate";

const fixture = {
	components: {
		Article: null,
		Breadcrumb: { type: "BreadcrumbList", props: { itemListElement: "readonly ListItem[]" } },
	},
	builders: {
		Person: null,
		ListItem: { props: { position: "number" } },
	},
};

describe("renderSchema", () => {
	it("renders the fixture", () => {
		expect(Object.fromEntries(renderSchema(fixture))).toMatchSnapshot();
	});

	it("defaults the schema.org type to the entry name", () => {
		const file = renderSchema({ components: { Article: null } }).get("components/Article.tsx");
		expect(file).toContain(`import type { ArticleLeaf } from "schema-dts";`);
		expect(file).toContain(`export const Article: SchemaComponent<ArticleLeaf> = createSchemaComponent("Article");`);
	});

	it("names files and exports after the entry, and types after `type`", () => {
		const files = renderSchema({ components: { Breadcrumb: { type: "BreadcrumbList" } } });
		expect([...files.keys()]).toEqual(["components/Breadcrumb.tsx", "index.ts"]);
		expect(files.get("components/Breadcrumb.tsx")).toContain(
			`export const Breadcrumb: SchemaComponent<BreadcrumbListLeaf> = createSchemaComponent("BreadcrumbList");`,
		);
	});

	it("gives builders a lowercase export name and no JSX", () => {
		const files = renderSchema({ builders: { ListItem: null } });
		expect(files.get("builders/ListItem.ts")).toContain(
			`export const listItem: SchemaBuilder<ListItemLeaf> = createSchemaBuilder("ListItem");`,
		);
	});

	it("renders props as overrides and imports the schema-dts types they use, once", () => {
		const file = renderSchema({
			components: { Article: { props: { author: "Person", contributor: "readonly Person[]", wordCount: "number" } } },
		}).get("components/Article.tsx");
		expect(file).toContain(`import type { ArticleLeaf, Person } from "schema-dts";`);
		expect(file).toContain(
			`SchemaComponent<ArticleLeaf, { author: Person; contributor: readonly Person[]; wordCount: number }>`,
		);
	});

	it("does not import global TypeScript types from schema-dts", () => {
		const file = renderSchema({ components: { Article: { props: { about: "Record<string, Text>" } } } }).get(
			"components/Article.tsx",
		);
		expect(file).toContain(`import type { ArticleLeaf, Text } from "schema-dts";`);
	});

	it("exports everything from a sorted index", () => {
		expect(renderSchema(fixture).get("index.ts")).toBe(
			[
				"// Generated from schema.yaml. Do not edit.",
				`export * from "./builders/ListItem";`,
				`export * from "./builders/Person";`,
				`export * from "./components/Article";`,
				`export * from "./components/Breadcrumb";`,
				"",
			].join("\n"),
		);
	});

	it("handles empty and missing sections", () => {
		expect([...renderSchema({}).keys()]).toEqual(["index.ts"]);
		expect([...renderSchema({ components: null, builders: {} }).keys()]).toEqual(["index.ts"]);
	});
});

describe("generate", () => {
	let dir: string;
	const root = () => pathToFileURL(`${dir}/`);
	const schema = (yaml: string) => writeFileSync(join(dir, "schema.yaml"), yaml);

	afterEach(() => rmSync(dir, { recursive: true, force: true }));

	it("writes the rendered files and removes ones dropped from the schema", () => {
		dir = mkdtempSync(join(tmpdir(), "seo-generate-"));

		schema("components:\n  Article:\nbuilders:\n  Person:\n");
		generate(root());
		expect(readFileSync(join(dir, "components/Article.tsx"), "utf8")).toContain("createSchemaComponent(\"Article\")");
		expect(existsSync(join(dir, "builders/Person.ts"))).toBe(true);

		schema("builders:\n  Person:\n");
		generate(root());
		expect(existsSync(join(dir, "components/Article.tsx"))).toBe(false);
		expect(existsSync(join(dir, "builders/Person.ts"))).toBe(true);
		expect(readFileSync(join(dir, "index.ts"), "utf8")).not.toContain("Article");
	});

	it("accepts an empty schema.yaml", () => {
		dir = mkdtempSync(join(tmpdir(), "seo-generate-"));
		schema("");
		generate(root());
		expect(readFileSync(join(dir, "index.ts"), "utf8")).toBe("// Generated from schema.yaml. Do not edit.\n\n");
	});
});
