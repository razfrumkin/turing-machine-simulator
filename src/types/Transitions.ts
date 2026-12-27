import type { Case } from "@compiler";

/** The case for each state name, then each symbol. */
export type Transitions = ReadonlyMap<string, ReadonlyMap<string, Case>>;
