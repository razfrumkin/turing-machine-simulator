import type { Case } from "@compiler";
import type { Configuration } from "@/interfaces";
import type { Transitions } from "@/types";

/** The case the next step will use, or `null` if the machine has halted. */
export const findCase = (
  transitions: Transitions,
  { state, tape }: Configuration,
): Case | null => transitions.get(state)?.get(tape.head) ?? null;
