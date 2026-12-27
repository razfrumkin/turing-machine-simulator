import { BLANK } from "@/constants";
import type { Tape, TapeCell } from "@/interfaces";

const readCells = (first: TapeCell | null): string[] => {
  const symbols: string[] = [];

  for (let cell = first; cell !== null; cell = cell.next) {
    symbols.push(cell.symbol);
  }

  return symbols;
};

/** The tape's contents as text, without the blanks around them. */
export const readTape = (tape: Tape): string => {
  const symbols = [
    ...readCells(tape.left).reverse(),
    tape.head,
    ...readCells(tape.right),
  ];
  const isSymbol = (symbol: string): boolean => symbol !== BLANK;

  return symbols
    .slice(symbols.findIndex(isSymbol), symbols.findLastIndex(isSymbol) + 1)
    .join("");
};
