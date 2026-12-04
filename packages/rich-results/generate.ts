import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { parse } from "yaml";

export type Entry = { type?: string; props?: Record<string, string> } | null;
export type Kind = "components" | "builders";
export type Schema = Partial<Record<Kind, Record<string, Entry> | null>>;

const HEADER = "// Generated from schema.yaml. Do not edit.\n";

/** Global TypeScript types that may appear in prop types, but are not exported by schema-dts */
const BUILTINS = new Set(["Array", "ReadonlyArray", "Readonly", "Record", "Partial", "Required", "Pick", "Omit", "NonNullable"]);

const KIND = {
	components: { ext: "tsx", factory: "createSchemaComponent", T: "SchemaComponent", ident: (n: string) => n },
	builders:   { ext: "ts",  factory: "createSchemaBuilder",   T: "SchemaBuilder",   ident: (n: string) => n[0].toLowerCase() + n.slice(1) },
} as const;

const KINDS = Object.keys(KIND) as Kind[];

/**
 * Render the generated sources for a schema, without touching the file system.
 *
 * @returns file contents by path, relative to the package root
 */
export function renderSchema(schema: Schema): Map<string, string> {
	const files = new Map<string, string>();
	const index: string[] = [];

	for (const kind of KINDS) {
		const { ext, factory, T, ident } = KIND[kind];

		for (const [name, e] of Object.entries(schema[kind] ?? {})) {
			const type = e?.type ?? name;
			const props = Object.entries(e?.props ?? {});
			const used = props.flatMap(([, t]) => t.match(/\b[A-Z]\w*/g) ?? []).filter((t) => !BUILTINS.has(t));
			const refs = [...new Set([`${type}Leaf`, ...used])];
			const over = props.length ? `, { ${props.map(([k, t]) => `${k}: ${t}`).join("; ")} }` : "";
			const base = `${kind}/${name[0].toLowerCase()}${name.slice(1)}`;

			index.push(`export * from "./${base}";`);
			files.set(`${base}.${ext}`, `${HEADER}import type { ${refs.join(", ")} } from "schema-dts";
import { ${factory}, type ${T} } from "../core/schema";

/** https://schema.org/${type} */
export const ${ident(name)}: ${T}<${type}Leaf${over}> = ${factory}("${type}");
`);
		}
	}

	files.set("index.ts", `${HEADER}${index.sort().join("\n")}\n`);
	return files;
}

/** Write a file only if its contents changed, so watchers and incremental builds are not triggered needlessly */
function write(path: URL, content: string): void {
	let cur: string | undefined;
	try { cur = readFileSync(path, "utf8"); } catch {}
	if (cur !== content) writeFileSync(path, content);
}

/**
 * Generate components/, builders/ and index.ts from schema.yaml,
 * deleting generated files whose entry was removed from the schema.
 *
 * @param root directory holding schema.yaml, as a file URL ending in "/"
 */
export function generate(root: URL = new URL("./", import.meta.url)): void {
	const schema: Schema = parse(readFileSync(new URL("schema.yaml", root), "utf8")) ?? {};
	const files = renderSchema(schema);

	for (const kind of KINDS) {
		const dir = new URL(`${kind}/`, root);
		mkdirSync(dir, { recursive: true });
		for (const f of readdirSync(dir))
			if (!files.has(`${kind}/${f}`)) rmSync(new URL(f, dir), { recursive: true });
	}
	for (const [path, content] of files) write(new URL(path, root), content);
}

if (import.meta.main) generate();
