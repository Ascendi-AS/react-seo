import type { PersonLeaf } from "schema-dts";
import { createSchemaBuilder, createSchemaComponent, type SchemaBuilder, type SchemaComponent } from "../core/schema";

/** https://schema.org/Person */
// export const Person: SchemaComponent<PersonLeaf> = createSchemaComponent("Person");

/** A Person node for nesting, e.g. in `author`. */
export const person: SchemaBuilder<PersonLeaf> = createSchemaBuilder("Person");