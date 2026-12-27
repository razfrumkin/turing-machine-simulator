import initialize, { compile } from "@compiler";
import wasmUrl from "@compiler/compiler_bg.wasm?url&inline";
import { beforeAll, expect, test } from "vitest";

beforeAll(async () => {
  await initialize({ module_or_path: wasmUrl });
});

test("returns a machine as plain data", () => {
  expect(compile("initial state a { '😀' / '1', R -> self }")).toEqual({
    type: "success",
    machine: {
      initialState: "a",
      states: [
        {
          name: "a",
          cases: [
            {
              read: "😀",
              write: "1",
              direction: "right",
              target: "a",
              span: { start: 18, end: 39, line: 1, column: 19 },
            },
          ],
        },
      ],
    },
  });
});

test("returns every error as plain data", () => {
  expect(compile("initial state a { x '1', R -> b }")).toEqual({
    type: "failure",
    diagnostics: [
      {
        problem: { type: "unexpectedToken", expected: "slash" },
        span: { start: 20, end: 23, line: 1, column: 21 },
      },
    ],
  });
});

test("points at the right text after an emoji", () => {
  const source = "# 😀 # initial state a { '1' / '1', R -> missing }";
  const result = compile(source);

  if (result.type !== "failure") {
    throw new Error("Expected the program not to compile");
  }

  expect(
    result.diagnostics.map(({ span }) => source.slice(span.start, span.end)),
  ).toEqual(["missing"]);
});
