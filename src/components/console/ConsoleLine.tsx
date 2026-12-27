import { type FC, memo } from "react";
import { ConsoleEventType } from "@/enums";
import type { ConsoleEntry } from "@/interfaces";
import { describeEvent, formatTime } from "@/utils";

interface ConsoleLineProps {
  readonly entry: ConsoleEntry;
}

const getStyle = (type: ConsoleEventType): string => {
  switch (type) {
    case ConsoleEventType.CompileFailed:
      return "text-error";
    case ConsoleEventType.Halted:
      return "font-semibold";
    case ConsoleEventType.ExampleLoaded:
    case ConsoleEventType.Compiled:
    case ConsoleEventType.InputLoaded:
    case ConsoleEventType.Stepped:
    case ConsoleEventType.SteppedBack:
    case ConsoleEventType.Reset:
      return "";
  }
};

const ConsoleLineView: FC<ConsoleLineProps> = ({ entry: { time, event } }) => (
  <li translate="no" className="flex gap-2 py-0.5">
    <time
      dateTime={new Date(time).toISOString()}
      className="shrink-0 text-soft"
    >
      {formatTime(time)}
    </time>
    <span
      className={`min-w-0 wrap-anywhere whitespace-pre-line ${getStyle(event.type)}`}
    >
      {describeEvent(event)}
    </span>
  </li>
);

/** An entry never changes, so only new ones need to render during a run. */
export const ConsoleLine = memo(ConsoleLineView);
