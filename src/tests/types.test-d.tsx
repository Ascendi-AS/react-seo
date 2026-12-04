import type { ArticleLeaf, ListItem, Person, PersonLeaf } from "schema-dts";
import { describe, expectTypeOf, it } from "vitest";
import { createSchemaBuilder, createSchemaComponent } from "../core/schema";
import { Article, Breadcrumb, listItem, person } from "../index";

describe("factories", () => {
	it("only accept the @type of the schema-dts type", () => {
		createSchemaComponent<ArticleLeaf>("Article");
		// @ts-expect-error wrong @type for ArticleLeaf
		createSchemaComponent<ArticleLeaf>("NewsArticle");
		// @ts-expect-error wrong @type for PersonLeaf
		createSchemaBuilder<PersonLeaf>("Organization");
	});
});

describe("components", () => {
	it("accept schema.org props and builder output", () => {
		<Article headline="Hello" author={person({ name: "Ada" })} />;
		<Breadcrumb itemListElement={[listItem({ position: 1, name: "Home" })]} />;
	});

	it("require overridden props", () => {
		// @ts-expect-error itemListElement is required
		<Breadcrumb />;
	});

	it("reject nested objects without @type", () => {
		// @ts-expect-error author must be a typed Person/Organization (or an @id reference)
		<Article author={{ name: "Ada" }} />;
	});
});

describe("builders", () => {
	it("require overridden props", () => {
		// @ts-expect-error position is required
		listItem({ name: "Home" });
	});

	it("return the plain schema-dts type when nothing is overridden", () => {
		expectTypeOf(person({ name: "Ada" })).toEqualTypeOf<PersonLeaf>();
		expectTypeOf(person({ name: "Ada" })).toExtend<Person>();
	});

	it("return the overridden type, still usable as the schema-dts type", () => {
		expectTypeOf(listItem({ position: 1 }).position).toEqualTypeOf<number>();
		expectTypeOf(listItem({ position: 1 })).toExtend<ListItem>();
	});
});
