import type { Configuration } from "@/interfaces/Configuration";

/** A point in a run, linked to the one before it so the run can step back. */
export interface Moment {
  readonly configuration: Configuration;
  readonly previous: Moment | null;
}
