export const StepResultType = {
  Moved: "moved",
  Halted: "halted",
} as const;

export type StepResultType =
  (typeof StepResultType)[keyof typeof StepResultType];
