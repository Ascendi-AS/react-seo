/**
 * Generates components/, builders/ and index.ts from schema.yaml.
 *
 * Runs before build, test and typecheck. Run it by hand with `pnpm generate`.
 */
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { parse } from "yaml";

/** One entry in schema.yaml, keyed by its export name. An empty entry parses as null. */
type Entry = {
	/** schema.org type, when it differs from the entry's name */
	type?: string;
	/** Props whose types replace the ones in schema-dts, e.g. to make them required */
	props?: Record<string, string>;
} | null;

type Kind = "components" | "builders";
type Schema = Partial<Record<Kind, Record<string, Entry>>>;

type KindConfig = {
	extension: string;
	factory: string;
	returnType: string;
	exportName: (name: string) => string;
};

const KINDS: Record<Kind, KindConfig> = {
	components: {
		extension: "tsx",
		factory: "createSchemaComponent",
		returnType: "SchemaComponent",
		exportName: (name) => name,
	},
	builders: {
		extension: "ts",
		factory: "createSchemaBuilder",
		returnType: "SchemaBuilder",
		exportName: lowerFirst,
	},
};

const SRC = new URL("./", import.meta.url);
const HEADER = "// Generated from schema.yaml. Do not edit.";

export function generate() {
	const schema: Schema = parse(readFileSync(new URL("schema.yaml", SRC), "utf8"));
	const exports: string[] = [];

	for (const kind of Object.keys(KINDS) as Kind[]) {
		exports.push(...generateKind(kind, schema[kind] ?? {}));
	}

	writeIfChanged(new URL("index.ts", SRC), lines(HEADER, ...exports.sort()));
}

/** Writes one file per entry, removes files that left the schema, and returns their index.ts export lines */
function generateKind(kind: Kind, entries: Record<string, Entry>): string[] {
	const dir = new URL(`${kind}/`, SRC);
	mkdirSync(dir, { recursive: true });

	const written = new Set<string>();
	const exports: string[] = [];

	for (const [name, entry] of Object.entries(entries)) {
		const basename = lowerFirst(name);
		const file = `${basename}.${KINDS[kind].extension}`;

		writeIfChanged(new URL(file, dir), renderModule(kind, name, entry));
		written.add(file);
		exports.push(`export * from "./${kind}/${basename}";`);
	}

	removeStale(dir, written);
	return exports;
}

/** Source of the module that exports one component or builder */
function renderModule(kind: Kind, name: string, entry: Entry): string {
	const { factory, returnType, exportName } = KINDS[kind];
	const type = entry?.type ?? name;
	const props = Object.entries(entry?.props ?? {});

	// Generic arguments, e.g. `BreadcrumbListLeaf, { itemListElement: readonly ListItem[] }`
	let typeArgs = `${type}Leaf`;
	if (props.length) {
		typeArgs += `, { ${props.map(([prop, propType]) => `${prop}: ${propType}`).join("; ")} }`;
	}

	// The Leaf type plus every type the prop overrides refer to, all from schema-dts
	const imports = new Set([`${type}Leaf`, ...props.flatMap(([, propType]) => typeNames(propType))]);

	return lines(
		HEADER,
		`import type { ${[...imports].join(", ")} } from "schema-dts";`,
		`import { ${factory}, type ${returnType} } from "../core/schema";`,
		"",
		`/** https://schema.org/${type} */`,
		`export const ${exportName(name)}: ${returnType}<${typeArgs}> = ${factory}("${type}");`,
	);
}

/** Deletes files in dir that were not just written. Test files are kept. */
function removeStale(dir: URL, written: Set<string>) {
	for (const file of readdirSync(dir)) {
		if (written.has(file) || /\.(test|spec)\./.test(file)) continue;
		rmSync(new URL(file, dir));
	}
}

/** Writes only when the content differs, so unchanged files keep their mtime and watchers stay quiet */
function writeIfChanged(path: URL, content: string) {
	let current: string | undefined;
	try {
		current = readFileSync(path, "utf8");
	} catch {
		// file does not exist yet
	}
	if (current !== content) writeFileSync(path, content);
}

/** Capitalized identifiers in a type expression: `readonly ListItem[]` gives `["ListItem"]` */
function typeNames(typeExpression: string): string[] {
	return typeExpression.match(/\b[A-Z]\w*/g) ?? [];
}

function lowerFirst(text: string): string {
	return text[0].toLowerCase() + text.slice(1);
}

/** Joins lines and ends the file with a newline */
function lines(...content: string[]): string {
	return content.join("\n") + "\n";
}

if (import.meta.main) generate();
