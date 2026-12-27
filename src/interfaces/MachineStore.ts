import type { Machine } from "@compiler";
import type { Session } from "@/interfaces/Session";
import type { Speed } from "@/types";

export interface MachineStore {
  /** `null` until a program has compiled. */
  readonly session: Session | null;
  readonly isRunning: boolean;
  /** What the tape starts with. */
  readonly input: string;
  readonly speed: Speed;
  readonly loadMachine: (machine: Machine) => void;
  /** Sets the input for the next machine, without touching this one. */
  readonly prepareInput: (input: string) => void;
  /** Puts new text on the tape and goes back to the start. */
  readonly loadInput: (input: string) => void;
  readonly reset: () => void;
  readonly stepForward: () => void;
  readonly stepBack: () => void;
  readonly run: () => void;
  readonly pause: () => void;
  readonly setSpeed: (speed: Speed) => void;
}
