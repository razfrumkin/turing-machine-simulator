import { RunStatusType } from "@/enums";
import type { Session } from "@/interfaces";
import { isHalted } from "@/utils/machine/isHalted";

export const getRunStatus = (
  session: Session | null,
  isRunning: boolean,
): RunStatusType => {
  if (session === null) {
    return RunStatusType.NotLoaded;
  }

  if (isRunning) {
    return RunStatusType.Running;
  }

  if (isHalted(session)) {
    return RunStatusType.Halted;
  }

  return session.moment.previous === null
    ? RunStatusType.Ready
    : RunStatusType.Paused;
};
