import { type FC, useState } from "react";
import { ConfirmDialog } from "@/components/shared";
import { EXAMPLES } from "@/constants";
import type { Compiler, Example } from "@/interfaces";
import { useProgramStore } from "@/stores";

interface ExampleSelectProps {
  /** `null` while it loads. An example can't be opened before that. */
  readonly compiler: Compiler | null;
}

export const ExampleSelect: FC<ExampleSelectProps> = ({ compiler }) => {
  const source = useProgramStore((state) => state.source);
  const loadExample = useProgramStore((state) => state.loadExample);
  const [pending, setPending] = useState<Example | null>(null);

  const current = EXAMPLES.find((example) => example.source === source);
  const hasOwnCode = current === undefined && source.trim() !== "";

  const open = (example: Example): void => {
    if (compiler !== null) {
      loadExample(example, compiler);
    }

    setPending(null);
  };

  return (
    <>
      <select
        aria-label="Example program"
        className="h-11 w-36 min-w-0 rounded-control border border-key-border bg-key px-3 text-base outline-machine-ink hover:bg-key-hover desk:w-44"
        disabled={compiler === null}
        value={current?.name ?? ""}
        onChange={(event) => {
          const example = EXAMPLES.find(
            ({ name }) => name === event.target.value,
          );

          if (example === undefined) {
            return;
          }

          if (hasOwnCode) {
            setPending(example);
          } else {
            open(example);
          }
        }}
      >
        {current === undefined && (
          <option value="" className="bg-machine text-machine-ink">
            My program
          </option>
        )}
        {EXAMPLES.map(({ name }) => (
          <option
            key={name}
            value={name}
            className="bg-machine text-machine-ink"
          >
            {name}
          </option>
        ))}
      </select>
      {pending !== null && (
        <ConfirmDialog
          title="Replace your code?"
          message={`Opening “${pending.name}” replaces the code you wrote and the tape. Undo in the editor brings the code back until you close the page.`}
          confirmLabel="Replace my code"
          cancelLabel="Keep my code"
          onConfirm={() => {
            open(pending);
          }}
          onCancel={() => {
            setPending(null);
          }}
        />
      )}
    </>
  );
};
