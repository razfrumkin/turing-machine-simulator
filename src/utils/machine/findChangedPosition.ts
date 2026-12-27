import type { Session } from "@/interfaces";
import { findCase } from "@/utils/machine/findCase";

/** Where the last step wrote a different symbol, or `null` if it didn't. */
export const findChangedPosition = ({
  transitions,
  moment,
}: Session): number | null => {
  if (moment.previous === null) {
    return null;
  }

  const { configuration } = moment.previous;
  const written = findCase(transitions, configuration)?.write;

  return written === configuration.tape.head
    ? null
    : configuration.tape.position;
};
