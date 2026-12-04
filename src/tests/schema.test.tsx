import { readFileSync } from "node:fs";
import type { FC } from "react";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";
import type { Schema } from "../generate";
import * as lib from "../index";
import { jsonLd } from "./helpers";

// Driven by schema.yaml, so every new entry is covered without writing a test
const schema: Schema = parse(readFileSync(new URL("../schema.yaml", import.meta.url), "utf8")) ?? {};
const components = Object.entries(schema.components ?? {});
const builders = Object.entries(schema.builders ?? {});
const exports = lib as unknown as Record<string, unknown>;
const builderName = (name: string) => name[0].toLowerCase() + name.slice(1);

it("exports exactly the entries in schema.yaml", () => {
	expect(Object.keys(exports).sort()).toEqual(
		[...components.map(([name]) => name), ...builders.map(([name]) => builderName(name))].sort(),
	);
});

describe.each(components)("<%s />", (name, entry) => {
	it("renders one JSON-LD script with @context and its @type", () => {
		const Component = exports[name] as FC<object>;
		expect(jsonLd(<Component />)).toEqual({ "@context": "https://schema.org", "@type": entry?.type ?? name });
	});
});

describe.each(builders)("%s builder", (name, entry) => {
	it("returns an object with its @type and no @context", () => {
		const build = exports[builderName(name)] as (props: object) => unknown;
		expect(build({})).toEqual({ "@type": entry?.type ?? name });
	});
});
