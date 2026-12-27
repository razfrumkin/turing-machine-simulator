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
      <div className="flex h-11 min-w-0 items-center gap-2.5 rounded-control bg-paper px-3 @max-[20.5rem]:gap-1.5 @max-[20.5rem]:px-2.5 text-print">
        {/* On the narrowest phones the name needs this space more. */}
        <span className="text-[0.8125rem] text-print-soft @max-[25rem]:sr-only">
          State
        </span>
        <span
          translate="no"
          title={configuration?.state}
          className="flex-1 truncate pt-0.5 font-type text-xl leading-none font-bold @max-[20.5rem]:text-base @max-[20.5rem]:leading-none"
        >
          {configuration?.state ?? "–"}
        </span>
        <span
          className={`shrink-0 rounded border-2 border-current px-2 text-sm font-semibold ${status === RunStatusType.Halted ? "-rotate-4 text-print-new" : "text-print-soft"}`}
        >
          {STATUS_LABELS[status]}
        </span>
      </div>
      {/* As wide as Run, and right above it on a desktop. */}
      <div className="flex h-11 items-center justify-center gap-2 rounded-control bg-key px-3 text-sm desk:w-33">
        <span>Steps</span>
        <span className="pt-px font-mono text-lg leading-none font-semibold">
          {String(stepCount).padStart(4, "0")}
        </span>
      </div>
    </>
  );
};
