import { BLANK } from "@/constants";
import type { PositionedSymbol } from "@/interfaces";

/** Like `readTapeWindow`, for text that isn't on the tape yet. */
export const readTextWindow = (
  text: string,
  origin: number,
  center: number,
  reach: number,
): readonly PositionedSymbol[] => {
  const symbols = Array.from(text);

  return Array.from({ length: reach * 2 + 1 }, (_, index) => {
    const position = center - reach + index;

    return { position, symbol: symbols[position - origin] ?? BLANK };
  });
};
