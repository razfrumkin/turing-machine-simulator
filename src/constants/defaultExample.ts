import addOne from "/examples/add-one.tm?raw";
import { ExampleGroupType } from "@/enums";
import type { Example } from "@/interfaces";

export const DEFAULT_EXAMPLE: Example = {
  name: "Add one",
  group: ExampleGroupType.Numbers,
  source: addOne,
  input: "1011",
};
