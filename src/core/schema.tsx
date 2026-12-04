import type { JSX } from "react/jsx-runtime";
import { serializeJsonLd } from "./sanitize";

type Typed = { "@type": string };
export type SchemaComponent<T extends Typed> = (props: Omit<T, "@type">) => JSX.Element;

/**
 * Create application/ld+json script from data
 * 
 * @param data JSON
 * @returns JSON-LD
 */
export function JsonLd({ data }: { data: object }): JSX.Element {
	return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }} />;
}

/**
 * Insert schema.org structured data as LD-JSON
 * 
 * @returns schema as an LD-JSON object (jsx element)
 */
/*#__NO_SIDE_EFFECTS__*/
export function createSchemaComponent<T extends Typed>(type: T["@type"]): SchemaComponent<T> {
	return (props) => <JsonLd data={{ "@context": "https://schema.org", "@type": type, ...props }} />;
}

export type SchemaBuilder<T extends Typed> = (props: Omit<T, "@type">) => T;

/**
 * 
 * 
 * @returns schema as a raw object, not a jsx element
 */
/*#__NO_SIDE_EFFECTS__*/
export function createSchemaBuilder<T extends Typed>(type: T["@type"]): SchemaBuilder<T> {
	return (props) => ({ "@type": type, ...props }) as unknown as T;
}