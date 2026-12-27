import { create } from "zustand";
import { CONSOLE_LIMIT } from "@/constants";
import type { ConsoleStore } from "@/interfaces";

export const useConsoleStore = create<ConsoleStore>()((set) => ({
  entries: [],
  log: (event) => {
    set(({ entries }) => {
      const id = (entries.at(-1)?.id ?? 0) + 1;

      return {
        entries: [
          ...entries.slice(1 - CONSOLE_LIMIT),
          { id, time: Date.now(), event },
        ],
      };
    });
  },
  clear: () => {
    set({ entries: [] });
  },
}));
