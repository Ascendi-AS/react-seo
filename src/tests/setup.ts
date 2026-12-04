import { generate } from "../generate";

/** Vitest global setup: generate sources from schema.yaml, however the tests are started */
export default function setup(): void {
	generate();
}
