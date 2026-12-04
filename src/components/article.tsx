import type { ArticleLeaf } from "schema-dts";
import { createSchemaComponent, type SchemaComponent } from "../core/schema";

/** https://schema.org/Article */
export const Article: SchemaComponent<ArticleLeaf> = createSchemaComponent("Article");

// TODO: Consider adding warnings for missing recommended props in NODE_ENV === "development" only
// TODO: Helpers/builders for every component OR separate helpers like person(), organization() etc. into their own dir