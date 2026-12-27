import type { CompileResult } from "@compiler";

export interface Compiler {
  readonly compile: (source: string) => CompileResult;
}
