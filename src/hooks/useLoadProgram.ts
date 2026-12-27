import { useEffect } from "react";
import { DEFAULT_SOURCE } from "@/constants";
import { CompilerStatusType } from "@/enums";
import { useMachineStore } from "@/stores";
import type { CompilerStatus } from "@/types";

interface UseLoadProgramProps {
  readonly status: CompilerStatus;
}

/** Puts the starting program on the machine once the compiler is ready. */
export const useLoadProgram = ({ status }: UseLoadProgramProps): void => {
  const loadMachine = useMachineStore((state) => state.loadMachine);

  useEffect(() => {
    if (status.type !== CompilerStatusType.Ready) {
      return;
    }

    const result = status.compiler.compile(DEFAULT_SOURCE);

    if (result.type === "failure") {
      throw new Error("The starting program must compile");
    }

    loadMachine(result.machine);
  }, [status, loadMachine]);
};
