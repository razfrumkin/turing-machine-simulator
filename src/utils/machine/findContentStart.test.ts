import { expect, test } from "vitest";
import type { Tape } from "@/interfaces";
import { createTape, findContentStart } from "@/utils/machine";

test.each([
  ["on the first symbol", createTape("101"), 0],
  ["after leading blanks", createTape("  1"), 2],
  ["at the head on a blank tape", { ...createTape(""), position: 4 }, 4],
])("finds where the contents begin: %s", (_name, tape, start) => {
  expect(findContentStart(tape)).toBe(start);
});

test("finds contents to the left of the head", () => {
  const tape: Tape = {
    left: {
      symbol: " ",
      next: { symbol: "1", next: { symbol: " ", next: null } },
    },
    head: "0",
    right: null,
    position: 1,
  };

  expect(findContentStart(tape)).toBe(-1);
});
