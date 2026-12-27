import { StepResultType } from "@/enums";
import type { Configuration } from "@/interfaces";
import { findCase } from "@/utils/machine/findCase";
import { moveTape } from "@/utils/machine/moveTape";
import type { StepResult, Transitions } from "@/types";

export const step = (
  transitions: Transitions,
  configuration: Configuration,
): StepResult => {
  const appliedCase = findCase(transitions, configuration);

  if (appliedCase === null) {
    return { type: StepResultType.Halted };
  }

  const { write, direction, target } = appliedCase;

  return {
    type: StepResultType.Moved,
    appliedCase,
    configuration: {
      state: target,
      tape: moveTape({ ...configuration.tape, head: write }, direction),
      stepCount: configuration.stepCount + 1,
    },
  };
};
