import type { Diagnostic } from "@compiler";
import { expect, test } from "vitest";
import { ConsoleEventType } from "@/enums";
import { describeEvent } from "@/utils/describeEvent";

const createDiagnostics = (count: number): readonly Diagnostic[] =>
  Array.from({ length: count }, (_, index) => ({
    problem: { type: "incompleteArrow" },
    span: { start: index, end: index + 1, line: index + 1, column: 1 },
  }));
const describeErrors = (count: number): readonly string[] =>
  describeEvent({
    type: ConsoleEventType.CompileFailed,
    diagnostics: createDiagnostics(count),
  }).split("\n");

test("lists every error when there are few", () => {
  expect(describeErrors(20)).toHaveLength(21);
  expect(describeErrors(20).at(-1)).toBe(
    "Line 20, column 1: An arrow is written ->",
  );
});

test("counts the errors it leaves out", () => {
  expect(describeErrors(599)[0]).toBe("Not compiled, 599 errors");
  expect(describeErrors(599)).toHaveLength(22);
  expect(describeErrors(599).at(-1)).toBe("And 579 more");
});
