import { BLANK } from "@/constants";
import type { Tape } from "@/interfaces";

/** Where `readTape` begins on the tape. The head's place if it's all blank. */
export const findContentStart = ({
  left,
  head,
  right,
  position,
}: Tape): number => {
  let start = head === BLANK ? null : position;
  let place = position - 1;

  for (let cell = left; cell !== null; cell = cell.next) {
    if (cell.symbol !== BLANK) {
      start = place;
    }

    place -= 1;
  }

  place = position + 1;

  for (let cell = right; cell !== null && start === null; cell = cell.next) {
    if (cell.symbol !== BLANK) {
      start = place;
    }

    place += 1;
  }

  return start ?? position;
};
