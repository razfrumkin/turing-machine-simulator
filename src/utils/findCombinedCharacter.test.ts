import { expect, test } from "vitest";
import { findCombinedCharacter } from "@/utils";

test("accepts letters, spaces and simple emoji", () => {
  expect(findCombinedCharacter(" 10א😀 ")).toBeNull();
  expect(findCombinedCharacter("")).toBeNull();
});

test("finds the first character made of several code points", () => {
  expect(findCombinedCharacter("1👨‍👩‍👧0")).toBe("👨‍👩‍👧");
  expect(findCombinedCharacter("e\u0301")).toBe("e\u0301");
});
