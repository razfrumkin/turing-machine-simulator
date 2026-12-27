import type { Machine } from "@compiler";
import type { Transitions } from "@/types";

export const createTransitions = (machine: Machine): Transitions =>
  new Map(
    machine.states.map((state) => [
      state.name,
      new Map(state.cases.map((stateCase) => [stateCase.read, stateCase])),
    ]),
  );
