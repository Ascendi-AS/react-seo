import type { BreadcrumbListLeaf } from "schema-dts";
import { createSchemaComponent, type SchemaComponent } from "../core/schema";

/** https://schema.org/Breadcrumb */
export const Breadcrumb: SchemaComponent<BreadcrumbListLeaf> = createSchemaComponent("BreadcrumbList");