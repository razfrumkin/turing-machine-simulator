import type { ConsoleEntry } from "@/interfaces/ConsoleEntry";
import type { ConsoleEvent } from "@/types";

export interface ConsoleStore {
  /** Oldest first. */
  readonly entries: readonly ConsoleEntry[];
  readonly log: (event: ConsoleEvent) => void;
  readonly clear: () => void;
}
