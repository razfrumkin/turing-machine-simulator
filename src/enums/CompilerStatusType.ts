export const CompilerStatusType = {
  Loading: "loading",
  Ready: "ready",
  Failed: "failed",
} as const;

export type CompilerStatusType =
  (typeof CompilerStatusType)[keyof typeof CompilerStatusType];
