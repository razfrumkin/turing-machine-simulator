import type { Machine } from "@compiler";
import type { Session } from "@/interfaces";
import { createConfiguration } from "@/utils/machine/createConfiguration";
import { createTransitions } from "@/utils/machine/createTransitions";

interface CreateSessionProps {
  readonly id: number;
  readonly machine: Machine;
  readonly input: string;
}

export const createSession = ({
  id,
  machine,
  input,
}: CreateSessionProps): Session => ({
  id,
  machine,
  transitions: createTransitions(machine),
  moment: {
    configuration: createConfiguration(machine, input),
    previous: null,
  },
});
