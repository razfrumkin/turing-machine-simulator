import type { Machine } from "@compiler";
import { expect, test } from "vitest";
import addOne from "/examples/add-one.tm?raw";
import subtractOne from "/examples/subtract-one.tm?raw";
import sortDigits from "/examples/sort-digits.tm?raw";
import binaryToTally from "/examples/binary-to-tally.tm?raw";
import binaryAddition from "/examples/binary-addition.tm?raw";
import palindrome from "/examples/palindrome.tm?raw";
import balancedBrackets from "/examples/balanced-brackets.tm?raw";
import busyBeaver from "/examples/busy-beaver.tm?raw";
import countForever from "/examples/count-forever.tm?raw";
import copyString from "/examples/copy-string.tm?raw";
import evenOrOdd from "/examples/even-or-odd.tm?raw";
import unaryAddition from "/examples/unary-addition.tm?raw";
import { StepResultType } from "@/enums";
import type { Configuration } from "@/interfaces";
import {
  createConfiguration,
  createTransitions,
  findCase,
  readTape,
  step,
} from "@/utils/machine";
import { loadTestCompiler } from "@/test";

const MAX_STEPS = 1000;

const { compile } = await loadTestCompiler();

const compileMachine = (source: string): Machine => {
  const result = compile(source);

  if (result.type === "failure") {
    throw new Error(`Didn't compile: ${JSON.stringify(result.diagnostics)}`);
  }

  return result.machine;
};

/** Every configuration of a run, from the start until the machine halts. */
const run = (source: string, input: string): readonly Configuration[] => {
  const machine = compileMachine(source);
  const transitions = createTransitions(machine);
  let current = createConfiguration(machine, input);
  const history = [current];

  while (history.length <= MAX_STEPS) {
    const result = step(transitions, current);

    if (result.type === StepResultType.Halted) {
      return history;
    }

    current = result.configuration;
    history.push(current);
  }

  throw new Error(`Still running after ${String(MAX_STEPS)} steps`);
};

test.each([
  ["add-one on 1011", addOne, "1011", "1100", "done"],
  ["add-one on 111", addOne, "111", "1000", "done"],
  ["copy-string on 111", copyString, "111", "111 111", "H"],
  ["even-or-odd on 000", evenOrOdd, "000", "000$O$", "done"],
  ["even-or-odd on 0000", evenOrOdd, "0000", "0000$E$", "done"],
  ["unary-addition on 00c000", unaryAddition, "00c000", "xx 00000", "q5"],
])(
  "%s matches the old engine",
  (_name, source, input, finalTape, finalState) => {
    const last = run(source, input).at(-1);

    expect(last?.state).toBe(finalState);
    expect(last && readTape(last.tape)).toBe(finalTape);
  },
);

test.each([
  ["subtracts one", subtractOne, "1100", "1011"],
  ["subtracts one from one", subtractOne, "1", "0"],
  ["sorts mixed digits", sortDigits, "10110", "00111"],
  ["sorts digits in reverse", sortDigits, "111000", "000111"],
  ["leaves sorted digits alone", sortDigits, "0011", "0011"],
  ["turns five into tally marks", binaryToTally, "101", "|||||"],
  ["turns zero into no tally marks", binaryToTally, "0", ""],
  ["adds two numbers", binaryAddition, "101+11", "1000"],
  ["adds zero", binaryAddition, "101+0", "101"],
  ["accepts an even palindrome", palindrome, "abba", "Y"],
  ["accepts an odd palindrome", palindrome, "ababa", "Y"],
  ["rejects a word that isn't a palindrome", palindrome, "abab", "N"],
  ["accepts balanced brackets", balancedBrackets, "(()())", "Y"],
  ["rejects an opening bracket that's left", balancedBrackets, "(()", "N"],
  ["rejects a closing bracket that's left", balancedBrackets, "())(", "N"],
])("%s", (_name, source, input, finalTape) => {
  const last = run(source, input).at(-1);

  expect(last && readTape(last.tape)).toBe(finalTape);
});

test("the busy beaver takes 107 steps and leaves 13 ones", () => {
  const last = run(busyBeaver, "").at(-1);

  expect(last?.stepCount).toBe(107);
  expect(last && readTape(last.tape).replaceAll(" ", "")).toBe("1".repeat(13));
});

test("counting forever doesn't halt", () => {
  expect(() => run(countForever, "0")).toThrow("Still running");
});

test("writes, moves and changes state in one step", () => {
  const machine = compileMachine(
    "initial state a { '1' / '0', R -> b } state b {}",
  );
  const start = createConfiguration(machine, "12");
  const result = step(createTransitions(machine), start);

  expect(result).toMatchObject({
    type: StepResultType.Moved,
    appliedCase: { read: "1", write: "0", target: "b" },
    configuration: {
      state: "b",
      tape: { left: { symbol: "0" }, head: "2", position: 1 },
      stepCount: 1,
    },
  });
});

test("halts when no case matches", () => {
  const machine = compileMachine("initial state a { '1' / '1', R -> self }");
  const transitions = createTransitions(machine);
  const start = createConfiguration(machine, "2");

  expect(findCase(transitions, start)).toBeNull();
  expect(step(transitions, start)).toEqual({ type: StepResultType.Halted });
});

test("leaves earlier configurations unchanged, so a run can step back", () => {
  const history = run(addOne, "11");

  expect(history.map(({ tape }) => readTape(tape))).toEqual([
    "11",
    "11",
    "11",
    "11",
    "10",
    "00",
    "100",
  ]);
  expect(history.map(({ stepCount }) => stepCount)).toEqual([
    0, 1, 2, 3, 4, 5, 6,
  ]);
});

test("runs states named after built-in properties", () => {
  const history = run(
    "initial state constructor { '1' / '2', R -> __proto__ } state __proto__ {}",
    "1",
  );

  expect(history.at(-1)?.state).toBe("__proto__");
});

test("reads and writes emoji", () => {
  const last = run("initial state a { '😀' / '🎉', R -> self }", "😀😀").at(-1);

  expect(last && readTape(last.tape)).toBe("🎉🎉");
});
