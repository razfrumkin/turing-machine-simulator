import type { Case } from "@compiler";
import type { StepResultType } from "@/enums";
import type { Configuration } from "@/interfaces";

export type StepResult =
  | {
      readonly type: typeof StepResultType.Moved;
      readonly configuration: Configuration;
      readonly appliedCase: Case;
    }
  | { readonly type: typeof StepResultType.Halted };
