import addOne from "/examples/add-one.tm?raw";
import type { Example } from "@/interfaces";

export const DEFAULT_EXAMPLE: Example = {
  name: "Add one",
  source: addOne,
  input: "1011",
};
