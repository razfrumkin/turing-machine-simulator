import initialize, { compile, tokenize } from "@compiler";
import type { Compiler } from "@/interfaces";

export const loadCompiler = async (): Promise<Compiler> => {
  await initialize();

  return { compile, tokenize };
};
