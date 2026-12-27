import initialize, { compile, tokenize } from "@compiler";
import wasmUrl from "@compiler/compiler_bg.wasm?url&inline";
import type { Compiler } from "@/interfaces";

/** The real compiler. Tests have no server to fetch it from, so it's inlined. */
export const loadTestCompiler = async (): Promise<Compiler> => {
  await initialize({ module_or_path: wasmUrl });

  return { compile, tokenize };
};
