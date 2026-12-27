export const CopyStatusType = {
  Idle: "idle",
  Copied: "copied",
  Failed: "failed",
} as const;

export type CopyStatusType =
  (typeof CopyStatusType)[keyof typeof CopyStatusType];
