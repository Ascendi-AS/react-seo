import type { BreadcrumbListLeaf } from "schema-dts";
import { createSchemaComponent, type SchemaComponent } from "../core/schema";

/** https://schema.org/Breadcrumb */
export const Breadcrumb: SchemaComponent<BreadcrumbListLeaf> = createSchemaComponent("BreadcrumbList");

// TODO: Handle multiple paths: https://developers.google.com/search/docs/appearance/structured-data/breadcrumb#html_example
// TODO: Require itemListElement