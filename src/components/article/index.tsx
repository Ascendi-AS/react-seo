import type { ArticleLeaf } from "schema-dts";
import { createSchemaComponent, type SchemaComponent } from "../../core/schema";

/** https://schema.org/Article */
export const Article: SchemaComponent<ArticleLeaf> = createSchemaComponent("Article");