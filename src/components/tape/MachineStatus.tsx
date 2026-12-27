import type { FC } from "react";
import { RunStatusType } from "@/enums";
import { useMachineStore } from "@/stores";
import { formatCount, formatSymbol } from "@/utils";
import { getRunStatus, readTape } from "@/utils/machine";

interface MachineStatusProps {}

const STATUS_LABELS: Readonly<Record<RunStatusType, string>> = {
  [RunStatusType.NotLoaded]: "Not loaded",
  [RunStatusType.Ready]: "Ready",
  [RunStatusType.Running]: "Running",
  [RunStatusType.Paused]: "Paused",
  [RunStatusType.Halted]: "Halted",
};

export const MachineStatus: FC<MachineStatusProps> = () => {
  const session = useMachineStore((state) => state.session);
  const isRunning = useMachineStore((state) => state.isRunning);

  const status = getRunStatus(session, isRunning);
  const configuration = session?.moment.configuration;
  const stepCount = configuration?.stepCount ?? 0;

  const describe = (): string => {
    if (configuration === undefined) {
      return "";
    }

    const { state, tape } = configuration;

    switch (status) {
      case RunStatusType.NotLoaded:
        return "";
      // Reading out every step of a run would never catch up with it.
      case RunStatusType.Running:
        return "Running";
      case RunStatusType.Halted:
        return `Halted in state ${state} after ${formatCount(stepCount, "step")}. Tape: ${readTape(tape) || "blank"}.`;
      // The whole tape, so putting something new on it is always noticed.
      case RunStatusType.Ready:
        return `Ready in state ${state}. Tape: ${readTape(tape) || "blank"}. The head reads ${formatSymbol(tape.head)}.`;
      case RunStatusType.Paused:
        return `Paused. Step ${String(stepCount)}, state ${state}, the head reads ${formatSymbol(tape.head)}.`;
    }
  };

  return (
    <>
      <p role="status" className="sr-only">
        {describe()}
      </p>
      <div className="min-w-0">
        <div className="flex min-w-0 items-baseline gap-2">
          {/* A fixed width, so the name stays still when the status changes. */}
          <span
            className={`min-w-15 shrink-0 text-sm @min-[25rem]:min-w-27 ${status === RunStatusType.Halted ? "font-medium text-accent" : "text-machine-soft"}`}
          >
            {STATUS_LABELS[status]}
            {configuration !== undefined && (
              <span className="@max-[25rem]:sr-only"> in state</span>
            )}
          </span>
          <span
            translate="no"
            title={configuration?.state}
            className="min-w-0 truncate pt-0.5 font-type text-xl leading-tight font-bold"
          >
            {configuration?.state}
          </span>
        </div>
        <p className="text-sm text-machine-soft tabular-nums">
          {formatCount(stepCount, "step")}
        </p>
      </div>
    </>
  );
};
