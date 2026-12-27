import type { CompilerStatusType } from "@/enums";
import type { Compiler } from "@/interfaces";

export type CompilerStatus =
  | { readonly type: typeof CompilerStatusType.Loading }
  | {
      readonly type: typeof CompilerStatusType.Ready;
      readonly compiler: Compiler;
    }
  | { readonly type: typeof CompilerStatusType.Failed };
