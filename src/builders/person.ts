import type { PersonLeaf } from "schema-dts";
import { createSchemaBuilder, type SchemaBuilder } from "../core/schema";

/** https://schema.org/Person */
export const person: SchemaBuilder<PersonLeaf> = createSchemaBuilder("Person");