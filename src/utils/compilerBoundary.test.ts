import initialize, { compilerInfo } from "@compiler";
import wasmUrl from "@compiler/compiler_bg.wasm?url&inline";
import { expect, test } from "vitest";

test("returns typed data from the real WebAssembly module", async () => {
  await initialize({ module_or_path: wasmUrl });

  expect(compilerInfo()).toEqual({ version: "0.1.0" });
});
