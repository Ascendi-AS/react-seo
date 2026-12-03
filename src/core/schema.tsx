import type { JSX } from "react/jsx-runtime";
import { serializeJsonLd } from "./sanitize";

type Typed = { "@type": string };
export type SchemaComponent<T extends Typed> = (props: Omit<T, "@type">) => JSX.Element;

export function JsonLd({ data }: { data: object }): JSX.Element {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }} />;
}


/**
 * Insert schema.org structured data as LD-JSON
 * 
 * @returns LD-JSON object
 */
export function createSchemaComponent<T extends Typed>(type: T["@type"]): SchemaComponent<T> {
  return (props) => <JsonLd data={{ "@context": "https://schema.org", "@type": type, ...props }} />;
}