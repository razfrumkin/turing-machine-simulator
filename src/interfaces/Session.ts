import type { Machine } from "@compiler";
import type { Moment } from "@/interfaces/Moment";
import type { Transitions } from "@/types";

/** One machine on one input, from the start to the current moment. */
export interface Session {
  /** Different for every new session, even with the same machine and input. */
  readonly id: number;
  readonly machine: Machine;
  readonly transitions: Transitions;
  readonly moment: Moment;
}
