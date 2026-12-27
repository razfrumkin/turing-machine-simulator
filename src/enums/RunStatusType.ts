export const RunStatusType = {
  NotLoaded: "notLoaded",
  Ready: "ready",
  Running: "running",
  Paused: "paused",
  Halted: "halted",
} as const;

export type RunStatusType = (typeof RunStatusType)[keyof typeof RunStatusType];
