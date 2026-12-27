import type { TapeCell } from "@/interfaces/TapeCell";

/**
 * Both sides start at the cell next to the head and go outward. `null` means
 * only blanks from there on. Cells are never changed, so earlier tapes stay
 * valid and share cells with later ones, which keeps stepping back cheap.
 */
export interface Tape {
  readonly left: TapeCell | null;
  readonly head: string;
  readonly right: TapeCell | null;
  /** Where the head is. The first input character is at 0. */
  readonly position: number;
}
