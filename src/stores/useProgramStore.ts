import { create } from "zustand";
import { DEFAULT_SOURCE } from "@/constants";
import { ConsoleEventType } from "@/enums";
import type { ProgramStore } from "@/interfaces";
import { useConsoleStore } from "@/stores/useConsoleStore";
import { useMachineStore } from "@/stores/useMachineStore";

export const useProgramStore = create<ProgramStore>()((set, get) => ({
  source: DEFAULT_SOURCE,
  compiledSource: null,
  setSource: (source) => {
    set({ source });
  },
  compileProgram: (compiler) => {
    const { source } = get();
    const { log } = useConsoleStore.getState();
    const result = compiler.compile(source);

    if (result.type === "failure") {
      const { diagnostics } = result;
      log({ type: ConsoleEventType.CompileFailed, diagnostics });

      return diagnostics;
    }

    useMachineStore.getState().loadMachine(result.machine);
    set({ compiledSource: source });
    log({
      type: ConsoleEventType.Compiled,
      stateCount: result.machine.states.length,
    });

    return [];
  },
}));
