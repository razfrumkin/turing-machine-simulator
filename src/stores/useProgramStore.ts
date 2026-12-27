import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DEFAULT_EXAMPLE, STORAGE_KEYS } from "@/constants";
import { ConsoleEventType } from "@/enums";
import type { ProgramStore } from "@/interfaces";
import { useConsoleStore } from "@/stores/useConsoleStore";
import { useMachineStore } from "@/stores/useMachineStore";
import { createSavedState, isString, readSaved } from "@/utils";

export const useProgramStore = create<ProgramStore>()(
  persist(
    (set, get) => ({
      source: DEFAULT_EXAMPLE.source,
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
      loadExample: ({ name, source, input }, compiler) => {
        set({ source });
        useMachineStore.getState().prepareInput(input);
        useConsoleStore
          .getState()
          .log({ type: ConsoleEventType.ExampleLoaded, name });
        get().compileProgram(compiler);
      },
    }),
    {
      name: STORAGE_KEYS.program,
      storage: createSavedState(),
      partialize: ({ source }) => ({ source }),
      merge: (saved, current) => ({
        ...current,
        source: readSaved(saved, "source", isString, current.source),
      }),
    },
  ),
);
