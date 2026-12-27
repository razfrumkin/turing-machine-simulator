import { StepResultType } from "@/enums";
import type { Session } from "@/interfaces";
import { step } from "@/utils/machine/step";

/** Runs one step. A halted session is returned as it is. */
export const advanceSession = (session: Session): Session => {
  const result = step(session.transitions, session.moment.configuration);

  switch (result.type) {
    case StepResultType.Moved:
      return {
        ...session,
        moment: {
          configuration: result.configuration,
          previous: session.moment,
        },
      };
    case StepResultType.Halted:
      return session;
  }
};
