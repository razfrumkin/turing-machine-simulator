import type { Tape } from "@/interfaces/Tape";

/** Everything needed to continue a run from one moment. */
export interface Configuration {
  readonly state: string;
  readonly tape: Tape;
  readonly stepCount: number;
}
