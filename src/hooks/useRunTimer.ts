import { useInterval } from "usehooks-ts";
import { BASE_STEP_DELAY } from "@/constants";
import { useMachineStore } from "@/stores";

/** The only place that runs steps over time. Use it once. */
export const useRunTimer = (): void => {
  const isRunning = useMachineStore((state) => state.isRunning);
  const speed = useMachineStore((state) => state.speed);
  const stepForward = useMachineStore((state) => state.stepForward);

  // No delay means no timer.
  useInterval(stepForward, isRunning ? BASE_STEP_DELAY / speed : null);
};
