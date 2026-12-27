import balancedBrackets from "/examples/balanced-brackets.tm?raw";
import binaryAddition from "/examples/binary-addition.tm?raw";
import binaryToTally from "/examples/binary-to-tally.tm?raw";
import busyBeaver from "/examples/busy-beaver.tm?raw";
import countForever from "/examples/count-forever.tm?raw";
import palindrome from "/examples/palindrome.tm?raw";
import sortDigits from "/examples/sort-digits.tm?raw";
import subtractOne from "/examples/subtract-one.tm?raw";
import copyString from "/examples/copy-string.tm?raw";
import evenOrOdd from "/examples/even-or-odd.tm?raw";
import unaryAddition from "/examples/unary-addition.tm?raw";
import { DEFAULT_EXAMPLE } from "@/constants/defaultExample";
import { ExampleGroupType } from "@/enums";
import type { Example } from "@/interfaces";

export const EXAMPLES: readonly Example[] = [
  DEFAULT_EXAMPLE,
  {
    name: "Subtract one",
    group: ExampleGroupType.Numbers,
    source: subtractOne,
    input: "1100",
  },
  {
    name: "Binary addition",
    group: ExampleGroupType.Numbers,
    source: binaryAddition,
    input: "101+11",
  },
  {
    name: "Unary addition",
    group: ExampleGroupType.Numbers,
    source: unaryAddition,
    input: "00c000",
  },
  {
    name: "Binary to tally marks",
    group: ExampleGroupType.Numbers,
    source: binaryToTally,
    input: "101",
  },
  {
    name: "Even or odd",
    group: ExampleGroupType.Numbers,
    source: evenOrOdd,
    input: "000",
  },
  {
    name: "Copy a string",
    group: ExampleGroupType.Text,
    source: copyString,
    input: "111",
  },
  {
    name: "Palindrome check",
    group: ExampleGroupType.Text,
    source: palindrome,
    input: "abba",
  },
  {
    name: "Balanced brackets",
    group: ExampleGroupType.Text,
    source: balancedBrackets,
    input: "(()())",
  },
  {
    name: "Sort zeros and ones",
    group: ExampleGroupType.Text,
    source: sortDigits,
    input: "10110",
  },
  {
    name: "Busy beaver",
    group: ExampleGroupType.Classics,
    source: busyBeaver,
    input: "",
  },
  {
    name: "Count forever",
    group: ExampleGroupType.Classics,
    source: countForever,
    input: "0",
  },
];
