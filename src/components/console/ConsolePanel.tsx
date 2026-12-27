import type { FC } from "react";
import { ConsoleLine } from "@/components/console/ConsoleLine";
import { useConsoleStore } from "@/stores";

interface ConsolePanelProps {}

export const ConsolePanel: FC<ConsolePanelProps> = () => {
  const entries = useConsoleStore((state) => state.entries);
  const clear = useConsoleStore((state) => state.clear);
  const isEmpty = entries.length === 0;

  // The tab panel around this scrolls. It's a reversed column, which stays at the
  // bottom as lines are added, unless the user has scrolled up to read.
  return (
    <section aria-label="Console" className="contents">
      <div className="sticky top-0 order-last flex shrink-0 items-center gap-1 bg-sheet pr-2.5 pl-4">
        <p className="min-w-0 flex-1 text-sm text-soft">
          {isEmpty && "Nothing here yet"}
        </p>
        <button
          type="button"
          className="h-11 rounded-control px-3 text-sm text-soft hover:bg-ground hover:text-ink aria-disabled:cursor-default aria-disabled:opacity-50 aria-disabled:hover:text-soft aria-disabled:hover:bg-transparent"
          aria-disabled={isEmpty}
          onClick={isEmpty ? undefined : clear}
        >
          Clear
        </button>
      </div>
      <ol className="mb-auto px-4 pb-2 font-mono text-sm leading-relaxed">
        {entries.map((entry) => (
          <ConsoleLine key={entry.id} entry={entry} />
        ))}
      </ol>
    </section>
  );
};
