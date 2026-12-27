import type { Machine } from "@compiler";
import { create } from "zustand";
import { DEFAULT_INPUT } from "@/constants";
import { ConsoleEventType } from "@/enums";
import type { MachineStore, Session } from "@/interfaces";
import { useConsoleStore } from "@/stores/useConsoleStore";
import {
  advanceSession,
  createSession,
  findCase,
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

export const useMachineStore = create<MachineStore>()((set, get) => {
  const { log } = useConsoleStore.getState();

  const advance = (shouldKeepRunning: boolean): void => {
    const { session } = get();

    if (session === null) {
      return;
    }

    const { transitions, moment } = session;
    const appliedCase = findCase(transitions, moment.configuration);

    if (appliedCase === null) {
      set({ isRunning: false });

      return;
    }

    const next = advanceSession(session);
    const hasHalted = isHalted(next);
    set({ session: next, isRunning: shouldKeepRunning && !hasHalted });
    log({
      type: ConsoleEventType.Stepped,
      state: moment.configuration.state,
      appliedCase,
    });

    if (hasHalted) {
      const { state, stepCount } = next.moment.configuration;
      log({ type: ConsoleEventType.Halted, state, stepCount });
    }
  };

  return {
    session: null,
    isRunning: false,
    input: DEFAULT_INPUT,
    speed: 2,
    loadMachine: (machine) => {
      set(({ session, input }) => startOver(session, machine, input));
    },
    loadInput: (input) => {
      set(({ session }) => startOver(session, session?.machine, input));
      log({ type: ConsoleEventType.InputLoaded, input });
    },
    reset: () => {
      set(({ session, input }) => startOver(session, session?.machine, input));
      log({ type: ConsoleEventType.Reset });
    },
    stepForward: () => {
      advance(get().isRunning);
    },
    stepBack: () => {
      const { session } = get();

      if (session === null) {
        return;
      }

      const previous = rewindSession(session);
      set({ session: previous, isRunning: false });
      log({
        type: ConsoleEventType.SteppedBack,
        stepCount: previous.moment.configuration.stepCount,
      });
    },
    // The first step happens at once, so the button doesn't feel slow.
    run: () => {
      advance(true);
    },
    pause: () => {
      set({ isRunning: false });
    },
    setSpeed: (speed) => {
      set({ speed });
    },
  };
});
