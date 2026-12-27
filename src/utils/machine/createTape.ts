import { BLANK } from "@/constants";
import type { Tape, TapeCell } from "@/interfaces";

export const createTape = (input: string): Tape => {
  // Splits by code point, so an emoji is one symbol.
  const [head = BLANK, ...rest] = Array.from(input);
  const right = rest.reduceRight<TapeCell | null>(
    (next, symbol) => ({ symbol, next }),
    null,
  );

  return { left: null, head, right, position: 0 };
};
