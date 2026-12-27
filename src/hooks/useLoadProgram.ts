import { useEffect } from "react";
import type { Compiler } from "@/interfaces";
import { useProgramStore } from "@/stores";

interface UseLoadProgramProps {
  readonly compiler: Compiler | null;
}

/** Puts the starting program on the machine once the compiler is ready. */
export const useLoadProgram = ({ compiler }: UseLoadProgramProps): void => {
  const compileProgram = useProgramStore((state) => state.compileProgram);

  useEffect(() => {
    if (compiler !== null) {
      compileProgram(compiler);
    }
  }, [compiler, compileProgram]);
};
