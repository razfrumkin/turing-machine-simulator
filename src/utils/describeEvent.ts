import { LISTED_ERROR_LIMIT } from "@/constants";
import { ConsoleEventType } from "@/enums";
import type { ConsoleEvent } from "@/types";
import { describeProblem } from "@/utils/describeProblem";
import { formatCount } from "@/utils/formatCount";
import { formatSymbol } from "@/utils/formatSymbol";

export const describeEvent = (event: ConsoleEvent): string => {
  switch (event.type) {
    case ConsoleEventType.ExampleLoaded:
      return `Opened the example “${event.name}”`;
    case ConsoleEventType.Compiled:
      return `Compiled ${formatCount(event.stateCount, "state")}`;
    case ConsoleEventType.CompileFailed: {
      const hiddenCount = event.diagnostics.length - LISTED_ERROR_LIMIT;

      return [
        `Not compiled, ${formatCount(event.diagnostics.length, "error")}`,
        ...event.diagnostics
          .slice(0, LISTED_ERROR_LIMIT)
          .map(
            ({ problem, span }) =>
              `Line ${String(span.line)}, column ${String(span.column)}: ${describeProblem(problem)}`,
          ),
        ...(hiddenCount > 0 ? [`And ${String(hiddenCount)} more`] : []),
      ].join("\n");
    }
    case ConsoleEventType.InputLoaded:
      return event.input === ""
        ? "Cleared the tape"
        : `Put ${event.input} on the tape`;
    case ConsoleEventType.Stepped: {
      const { read, write, direction, target } = event.appliedCase;

      return `${event.state}: read ${formatSymbol(read)}, wrote ${formatSymbol(write)}, moved ${direction} → ${target}`;
    }
    case ConsoleEventType.SteppedBack:
      return `Stepped back to step ${String(event.stepCount)}`;
    case ConsoleEventType.Halted:
      return `Halted in ${event.state} after ${formatCount(event.stepCount, "step")}`;
    case ConsoleEventType.Reset:
      return "Reset to the start";
  }
};
