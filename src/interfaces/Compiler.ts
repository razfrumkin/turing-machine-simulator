import type { CompileResult, Syntax } from "@compiler";

export interface Compiler {
  readonly compile: (source: string) => CompileResult;
  readonly tokenize: (source: string) => Syntax;
}
