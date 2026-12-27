import type { CompilerInfo } from "@compiler";
import type { CompilerStatusType } from "@/enums";

export type CompilerStatus =
  | { readonly type: typeof CompilerStatusType.Loading }
  | {
      readonly type: typeof CompilerStatusType.Ready;
      readonly info: CompilerInfo;
    }
  | { readonly type: typeof CompilerStatusType.Failed };
