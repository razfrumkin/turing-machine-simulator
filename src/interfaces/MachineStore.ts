import type { Machine } from "@compiler";
import type { Session } from "@/interfaces/Session";
import type { Speed } from "@/types";

export interface MachineStore {
  /** `null` until a program has compiled. */
  readonly session: Session | null;
  readonly isRunning: boolean;
  /** What the tape starts with. */
  readonly input: string;
  /** What's typed in the input field, which may not be on the tape yet. */
  readonly draft: string;
  readonly speed: Speed;
  readonly loadMachine: (machine: Machine) => void;
  readonly setDraft: (draft: string) => void;
  /** Sets the input for the next machine, without touching this one. */
  readonly prepareInput: (input: string) => void;
  /** Puts the draft on the tape. */
  readonly loadDraft: () => void;
  readonly reset: () => void;
  readonly stepForward: () => void;
  readonly stepBack: () => void;
  readonly run: () => void;
  readonly pause: () => void;
  readonly setSpeed: (speed: Speed) => void;
}
