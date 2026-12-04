import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { parse } from "yaml";

type Entry = { type?: string; props?: Record<string, string> } | null;
type Kind = "components" | "builders";

const SRC = new URL("./", import.meta.url);
const HEADER = "// Generated from schema.yaml. Do not edit.\n";
const schema: Record<Kind, Record<string, Entry>> = parse(readFileSync(new URL("schema.yaml", SRC), "utf8"));

function write(path: URL, content: string) {
  let cur: string | undefined;
  try { cur = readFileSync(path, "utf8"); } catch {}
  if (cur !== content) writeFileSync(path, content);
}

const KIND = {
  components: { ext: "tsx", factory: "createSchemaComponent", T: "SchemaComponent", ident: (n: string) => n },
  builders:   { ext: "ts",  factory: "createSchemaBuilder",   T: "SchemaBuilder",   ident: (n: string) => n[0].toLowerCase() + n.slice(1) },
} as const;

export function generate() {
  const index: string[] = [];
  for (const kind of Object.keys(KIND) as Kind[]) {
    const { ext, factory, T, ident } = KIND[kind];
    const dir = new URL(`${kind}/`, SRC);
    mkdirSync(dir, { recursive: true });
    const keep = new Set<string>();

    for (const [name, e] of Object.entries(schema[kind] ?? {})) {
      const type = e?.type ?? name;
      const props = Object.entries(e?.props ?? {});
      const refs = [...new Set([`${type}Leaf`, ...props.flatMap(([, t]) => t.match(/\b[A-Z]\w*/g) ?? [])])];
      const over = props.length ? `, { ${props.map(([k, t]) => `${k}: ${t}`).join("; ")} }` : "";
      const file = `${name[0].toLowerCase()}${name.slice(1)}.${ext}`;
      keep.add(file);
      index.push(`export * from "./${kind}/${file.replace(/\.tsx?$/, "")}";`);
      write(new URL(file, dir), `${HEADER}import type { ${refs.join(", ")} } from "schema-dts";
import { ${factory}, type ${T} } from "../core/schema";

/** https://schema.org/${type} */
export const ${ident(name)}: ${T}<${type}Leaf${over}> = ${factory}("${type}");
`);
    }
    // delete files that are no longer in the schema (tests are left alone)
    for (const f of readdirSync(dir))
      if (!keep.has(f) && !/\.(test|spec)\./.test(f)) rmSync(new URL(f, dir));
  }
  write(new URL("index.ts", SRC), `${HEADER}${index.sort().join("\n")}\n`);
}

if (import.meta.main) generate();