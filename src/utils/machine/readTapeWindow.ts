import { BLANK } from "@/constants";
import type { PositionedSymbol, Tape, TapeCell } from "@/interfaces";

const readSide = (first: TapeCell | null, count: number): string[] => {
  const symbols: string[] = [];
  let cell = first;

  while (symbols.length < count) {
    symbols.push(cell?.symbol ?? BLANK);
    cell = cell?.next ?? null;
  }

  return symbols;
};

/** The cells around the head, from left to right. */
export const readTapeWindow = (
  tape: Tape,
  reach: number,
): readonly PositionedSymbol[] =>
  [
    ...readSide(tape.left, reach).reverse(),
    tape.head,
    ...readSide(tape.right, reach),
  ].map((symbol, index) => ({
    position: tape.position - reach + index,
    symbol,
  }));
