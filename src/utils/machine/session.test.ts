import { expect, test } from "vitest";
import { RunStatusType } from "@/enums";
import type { Session } from "@/interfaces";
import { loadTestCompiler } from "@/test";
import {
  advanceSession,
  createSession,
  createTape,
  findChangedPosition,
  getRunStatus,
  moveTape,
  readTapeWindow,
  rewindSession,
} from "@/utils/machine";

const { compile } = await loadTestCompiler();

const startSession = (source: string, input: string): Session => {
  const result = compile(source);

  if (result.type === "failure") {
    throw new Error("Expected the program to compile");
  }

  return createSession({ id: 1, machine: result.machine, input });
};

const FLIP =
  "initial state a { '1' / '0', R -> self '0' / '0', R -> b } state b {}";

test("stepping back returns to exactly the earlier moment", () => {
  const start = startSession(FLIP, "10");
  const later = advanceSession(advanceSession(start));

  expect(rewindSession(rewindSession(later))).toEqual(start);
  expect(rewindSession(start)).toBe(start);
});

test("a halted session stays where it is", () => {
  const halted = startSession(FLIP, "x");

  expect(advanceSession(halted)).toBe(halted);
});

test("finds the changed cell only when the symbol is different", () => {
  const start = startSession(FLIP, "10");
  const changed = advanceSession(start);
  const unchanged = advanceSession(changed);

  expect(findChangedPosition(start)).toBeNull();
  expect(findChangedPosition(changed)).toBe(0);
  expect(findChangedPosition(unchanged)).toBeNull();
});

test("describes every stage of a run", () => {
  const start = startSession(FLIP, "10");
  const middle = advanceSession(start);
  const end = advanceSession(middle);

  expect(getRunStatus(null, false)).toBe(RunStatusType.NotLoaded);
  expect(getRunStatus(start, false)).toBe(RunStatusType.Ready);
  expect(getRunStatus(middle, true)).toBe(RunStatusType.Running);
  expect(getRunStatus(middle, false)).toBe(RunStatusType.Paused);
  expect(getRunStatus(end, false)).toBe(RunStatusType.Halted);
});

test("reads the cells around the head, with blanks past the ends", () => {
  expect(readTapeWindow(moveTape(createTape("ab"), "right"), 2)).toEqual([
    { position: -1, symbol: " " },
    { position: 0, symbol: "a" },
    { position: 1, symbol: "b" },
    { position: 2, symbol: " " },
    { position: 3, symbol: " " },
  ]);
});
