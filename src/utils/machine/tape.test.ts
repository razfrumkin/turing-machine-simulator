import { expect, test } from "vitest";
import { createTape, moveTape, readTape } from "@/utils/machine";

test("starts with the head on the first input character", () => {
  expect(createTape("abc")).toMatchObject({ head: "a", position: 0 });
});

test("starts on a blank when there is no input", () => {
  expect(createTape("")).toEqual({
    left: null,
    head: " ",
    right: null,
    position: 0,
  });
});

test("keeps leading spaces in the input", () => {
  expect(createTape("  a").head).toBe(" ");
  expect(moveTape(moveTape(createTape("  a"), "right"), "right").head).toBe(
    "a",
  );
});

test("treats an emoji as one symbol", () => {
  const tape = createTape("😀1");

  expect(tape.head).toBe("😀");
  expect(moveTape(tape, "right").head).toBe("1");
});

test("goes on forever in both directions", () => {
  expect(moveTape(createTape("a"), "left")).toMatchObject({
    head: " ",
    position: -1,
  });
  expect(moveTape(createTape("a"), "right")).toMatchObject({
    head: " ",
    position: 1,
  });
});

test("comes back to the same tape after moving away and back", () => {
  const tape = createTape("ab");

  expect(moveTape(moveTape(tape, "left"), "right")).toEqual(tape);
  expect(moveTape(moveTape(tape, "right"), "left")).toEqual(tape);
});

test("stores nothing while walking over empty tape", () => {
  let tape = createTape("");

  for (let index = 0; index < 1000; index += 1) {
    tape = moveTape(tape, "right");
  }

  expect(tape).toEqual({ left: null, head: " ", right: null, position: 1000 });
});

test("reads the contents without the blanks around them", () => {
  expect(readTape(createTape("  a b  "))).toBe("a b");
  expect(readTape(createTape("   "))).toBe("");
  expect(readTape(moveTape(createTape("ab"), "right"))).toBe("ab");
});
