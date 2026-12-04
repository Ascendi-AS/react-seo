import type { JSX } from "react/jsx-runtime";
import { serializeJsonLd } from "./sanitize";

type Typed = { "@type": string };

/** Props of T without "@type", with the keys in O replaced (e.g. made required or narrowed) */
type Override<T extends Typed, O> = Omit<T, "@type" | keyof O> & O;

/** T with the keys in O replaced; plain T when there are no overrides */
type Overridden<T extends Typed, O> = [keyof O] extends [never] ? T : Omit<T, keyof O> & O;

export type SchemaComponent<T extends Typed, O = {}> = (props: Override<T, O>) => JSX.Element;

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
export function createSchemaComponent<T extends Typed, O = {}>(type: T["@type"]): SchemaComponent<T, O> {
	return (props) => <JsonLd data={pin({ "@context": "https://schema.org", "@type": type }, props)} />;
}

/**
 * Merge props into head, keeping head's keys first in the output and head's values winning,
 * so untyped data (e.g. `{...cmsData}`) can't override "@context" or "@type"
 */
function pin<H extends object>(head: H, props: object): H {
	return { ...head, ...props, ...head };
}

export type SchemaBuilder<T extends Typed, O = {}> = (props: Override<T, O>) => Overridden<T, O>;

/**
 * 
 * 
 * @returns schema as a raw object, not a jsx element
 */
/*#__NO_SIDE_EFFECTS__*/
export function createSchemaBuilder<T extends Typed, O = {}>(type: T["@type"]): SchemaBuilder<T, O> {
	return (props) => pin({ "@type": type }, props) as unknown as Overridden<T, O>;
}