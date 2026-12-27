import type { ConsoleEvent } from "@/types";

export interface ConsoleEntry {
  readonly id: number;
  /** Milliseconds since 1970. */
  readonly time: number;
  readonly event: ConsoleEvent;
}
