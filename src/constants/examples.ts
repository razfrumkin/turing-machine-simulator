import copyString from "/examples/copy-string.tm?raw";
import evenOrOdd from "/examples/even-or-odd.tm?raw";
import unaryAddition from "/examples/unary-addition.tm?raw";
import { DEFAULT_EXAMPLE } from "@/constants/defaultExample";
import type { Example } from "@/interfaces";

export const EXAMPLES: readonly Example[] = [
  DEFAULT_EXAMPLE,
  { name: "Copy a string", source: copyString, input: "111" },
  { name: "Even or odd", source: evenOrOdd, input: "000" },
  { name: "Unary addition", source: unaryAddition, input: "00c000" },
];
