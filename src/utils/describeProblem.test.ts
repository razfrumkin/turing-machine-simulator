import { expect, test } from "vitest";
import { loadTestCompiler } from "@/test";
import { describeProblem } from "@/utils";

const { compile } = await loadTestCompiler();

const explain = (source: string): readonly string[] => {
  const result = compile(source);

  return result.type === "failure"
    ? result.diagnostics.map(({ problem }) => describeProblem(problem))
    : [];
};

test.each([
  [
    "initial state a { '1' / '1' R -> self }",
    "Expected a comma before the direction",
  ],
  ["initial state a { '1' / '1', R -> cary }", "There is no state called cary"],
  ["initial state a { x / '1', R -> self }", "There is no constant called x"],
  ["initial state a {", "Expected } to end the state"],
  ["initial state a {} state a {}", "The name a is already used"],
  ["state a {}", "One state must be marked initial"],
  ["initial state a {} @", "@ can’t be used here"],
])("explains %s", (source, message) => {
  expect(explain(source)).toEqual([message]);
});
