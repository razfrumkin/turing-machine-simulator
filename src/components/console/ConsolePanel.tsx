import type { FC } from "react";
import { ConsoleLine } from "@/components/console/ConsoleLine";
import { useConsoleStore } from "@/stores";

interface ConsolePanelProps {}

export const ConsolePanel: FC<ConsolePanelProps> = () => {
  const entries = useConsoleStore((state) => state.entries);
  const clear = useConsoleStore((state) => state.clear);
  const isEmpty = entries.length === 0;

  return (
    <section
      aria-label="Console"
      className="flex min-h-0 flex-1 flex-col bg-sheet"
    >
      <div className="flex shrink-0 items-center gap-1 border-b border-rule py-1.5 pr-2.5 pl-4">
        <p className="min-w-0 flex-1 text-sm text-soft">
          {isEmpty ? "Nothing here yet" : "Newest at the bottom"}
        </p>
        <button
          type="button"
          className="h-11 rounded-control px-3 text-sm hover:bg-ground aria-disabled:cursor-default aria-disabled:text-soft aria-disabled:hover:bg-transparent"
          aria-disabled={isEmpty}
          onClick={isEmpty ? undefined : clear}
        >
          Clear
        </button>
      </div>
      {/* A reversed column stays at the bottom as lines are added, unless the
          user has scrolled up to read. */}
      <div
        role="group"
        aria-label="Log"
        className="flex min-h-0 flex-1 flex-col-reverse overflow-y-auto overscroll-contain"
      >
        <ol className="mb-auto px-4 py-2 font-mono text-sm leading-relaxed">
          {entries.map((entry) => (
            <ConsoleLine key={entry.id} entry={entry} />
          ))}
        </ol>
      </div>
    </section>
  );
};
