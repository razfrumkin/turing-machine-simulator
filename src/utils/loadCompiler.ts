import initialize, { compilerInfo, type CompilerInfo } from "@compiler";

export const loadCompiler = async (): Promise<CompilerInfo> => {
  await initialize();

  return compilerInfo();
};
