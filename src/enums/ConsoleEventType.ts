export const ConsoleEventType = {
  ExampleLoaded: "exampleLoaded",
  Compiled: "compiled",
  CompileFailed: "compileFailed",
  InputLoaded: "inputLoaded",
  Stepped: "stepped",
  SteppedBack: "steppedBack",
  Halted: "halted",
  Reset: "reset",
} as const;

export type ConsoleEventType =
  (typeof ConsoleEventType)[keyof typeof ConsoleEventType];
