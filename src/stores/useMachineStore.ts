import type { Machine } from "@compiler";
import { create } from "zustand";
import { DEFAULT_INPUT } from "@/constants";
import type { MachineStore, Session } from "@/interfaces";
import {
  advanceSession,
  createSession,
  isHalted,
  rewindSession,
} from "@/utils/machine";

/** Starting over always stops the old run, so it can't touch the new tape. */
const startOver = (
  session: Session | null,
  machine: Machine | undefined,
  input: string,
): Partial<MachineStore> => {
  if (machine === undefined) {
    return { input };
  }

  const id = (session?.id ?? 0) + 1;

  return {
    input,
    isRunning: false,
    session: createSession({ id, machine, input }),
  };
};

const advance = (
  { session }: MachineStore,
  shouldKeepRunning: boolean,
): Partial<MachineStore> => {
  if (session === null) {
    return {};
  }

  const next = advanceSession(session);

  return { session: next, isRunning: shouldKeepRunning && !isHalted(next) };
};

export const useMachineStore = create<MachineStore>()((set) => ({
  session: null,
  isRunning: false,
  input: DEFAULT_INPUT,
  speed: 2,
  loadMachine: (machine) => {
    set(({ session, input }) => startOver(session, machine, input));
  },
  loadInput: (input) => {
    set(({ session }) => startOver(session, session?.machine, input));
  },
  reset: () => {
    set(({ session, input }) => startOver(session, session?.machine, input));
  },
  stepForward: () => {
    set((state) => advance(state, state.isRunning));
  },
  stepBack: () => {
    set(({ session }) =>
      session === null
        ? {}
        : { session: rewindSession(session), isRunning: false },
    );
  },
  // The first step happens at once, so the button doesn't feel slow.
  run: () => {
    set((state) => advance(state, true));
  },
  pause: () => {
    set({ isRunning: false });
  },
  setSpeed: (speed) => {
    set({ speed });
  },
}));
