import { Pause, Play, RotateCcw, SkipBack, SkipForward } from "lucide-react";
import type { FC } from "react";
import { KeyButton } from "@/components/shared";
import { SpeedSelect } from "@/components/tape/SpeedSelect";
import { RunStatusType } from "@/enums";
import { useMachineStore } from "@/stores";
import { getRunStatus } from "@/utils/machine";

interface RunControlsProps {}

export const RunControls: FC<RunControlsProps> = () => {
  const session = useMachineStore((state) => state.session);
  const isRunning = useMachineStore((state) => state.isRunning);
  const reset = useMachineStore((state) => state.reset);
  const stepBack = useMachineStore((state) => state.stepBack);
  const stepForward = useMachineStore((state) => state.stepForward);
  const run = useMachineStore((state) => state.run);
  const pause = useMachineStore((state) => state.pause);

  const status = getRunStatus(session, isRunning);
  const isAtStart = !session?.moment.previous;
  const canStep =
    status === RunStatusType.Ready || status === RunStatusType.Paused;

  return (
    <div
      role="group"
      aria-label="Run controls"
      className="grid grid-cols-[1fr_1fr_1.45fr_1fr_1fr] gap-2 desk:flex desk:justify-center desk:gap-2.5"
    >
      <KeyButton
        label="Reset"
        icon={RotateCcw}
        isDisabled={isAtStart}
        onClick={reset}
      />
      <KeyButton
        label="Step back"
        icon={SkipBack}
        isDisabled={isAtStart || isRunning}
        onClick={stepBack}
      />
      <KeyButton
        label={isRunning ? "Pause" : "Run"}
        icon={isRunning ? Pause : Play}
        isPrimary
        isDisabled={!canStep && !isRunning}
        onClick={isRunning ? pause : run}
      />
      <KeyButton
        label="Step"
        icon={SkipForward}
        isDisabled={!canStep}
        onClick={stepForward}
      />
      <SpeedSelect />
    </div>
  );
};
