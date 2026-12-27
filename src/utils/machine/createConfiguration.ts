import type { Machine } from "@compiler";
import type { Configuration } from "@/interfaces";
import { createTape } from "@/utils/machine/createTape";

export const createConfiguration = (
  machine: Machine,
  input: string,
): Configuration => ({
  state: machine.initialState,
  tape: createTape(input),
  stepCount: 0,
});
