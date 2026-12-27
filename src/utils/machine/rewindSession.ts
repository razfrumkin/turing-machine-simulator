import type { Session } from "@/interfaces";

/** Undoes one step. A session at its start is returned as it is. */
export const rewindSession = (session: Session): Session => {
  const { previous } = session.moment;

  return previous === null ? session : { ...session, moment: previous };
};
