import type { ListItemLeaf } from "schema-dts";
import { createSchemaBuilder, type SchemaBuilder } from "../core/schema";

/** https://schema.org/ListItem */
export const listItem: SchemaBuilder<ListItemLeaf, { position: number }> = createSchemaBuilder("ListItem");