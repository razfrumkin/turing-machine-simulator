import type { Case, Diagnostic } from "@compiler";
import type { ConsoleEventType } from "@/enums";

export type ConsoleEvent =
  | {
      readonly type: typeof ConsoleEventType.ExampleLoaded;
      readonly name: string;
    }
  | {
      readonly type: typeof ConsoleEventType.Compiled;
      readonly stateCount: number;
    }
  | {
      readonly type: typeof ConsoleEventType.CompileFailed;
      readonly diagnostics: readonly Diagnostic[];
    }
  | {
      readonly type: typeof ConsoleEventType.InputLoaded;
      readonly input: string;
    }
  | {
      readonly type: typeof ConsoleEventType.Stepped;
      readonly state: string;
      readonly appliedCase: Case;
    }
  | {
      readonly type: typeof ConsoleEventType.SteppedBack;
      readonly stepCount: number;
    }
  | {
      readonly type: typeof ConsoleEventType.Halted;
      readonly state: string;
      readonly stepCount: number;
    }
  | { readonly type: typeof ConsoleEventType.Reset };
