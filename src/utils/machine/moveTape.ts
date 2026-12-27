import type { Direction } from "@compiler";
import { BLANK } from "@/constants";
import type { Tape, TapeCell } from "@/interfaces";

/** Drops blanks at the outer end, so walking over empty tape stores nothing. */
const addCell = (symbol: string, next: TapeCell | null): TapeCell | null =>
  symbol === BLANK && next === null ? null : { symbol, next };

export const moveTape = (tape: Tape, direction: Direction): Tape => {
  switch (direction) {
    case "left":
      return {
        left: tape.left?.next ?? null,
        head: tape.left?.symbol ?? BLANK,
        right: addCell(tape.head, tape.right),
        position: tape.position - 1,
      };
    case "right":
      return {
        left: addCell(tape.head, tape.left),
        head: tape.right?.symbol ?? BLANK,
        right: tape.right?.next ?? null,
        position: tape.position + 1,
      };
  }
};
