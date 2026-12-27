import { create } from "zustand";
import { DEFAULT_SOURCE } from "@/constants";
import type { ProgramStore } from "@/interfaces";
import { useMachineStore } from "@/stores/useMachineStore";

export const useProgramStore = create<ProgramStore>()((set, get) => ({
  source: DEFAULT_SOURCE,
  compiledSource: null,
  setSource: (source) => {
    set({ source });
  },
  compileProgram: (compiler) => {
    const { source } = get();
    const result = compiler.compile(source);

    if (result.type === "failure") {
      return result.diagnostics;
    }

    useMachineStore.getState().loadMachine(result.machine);
    set({ compiledSource: source });

    return [];
  },
}));
