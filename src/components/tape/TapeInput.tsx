import { type FC, type SubmitEvent, useId } from "react";
import { CopyTapeButton } from "@/components/tape/CopyTapeButton";
import { useMachineStore } from "@/stores";
import { findCombinedCharacter } from "@/utils";

interface TapeInputProps {}

export const TapeInput: FC<TapeInputProps> = () => {
  const draft = useMachineStore((state) => state.draft);
  const setDraft = useMachineStore((state) => state.setDraft);
  const loadDraft = useMachineStore((state) => state.loadDraft);
  const errorId = useId();
  const combined = findCombinedCharacter(draft);

  const handleSubmit = (event: SubmitEvent): void => {
    event.preventDefault();

    if (combined === null) {
      loadDraft();
    }
  };

  return (
    <form
      className="col-span-full flex flex-wrap items-center gap-2 desk:col-span-1"
      onSubmit={handleSubmit}
    >
      <label className="flex min-w-0 flex-1 items-center gap-2 text-sm">
        Input
        <input
          className="h-11 min-w-0 flex-1 rounded-control border border-key-border bg-key px-3 font-mono text-base outline-machine-ink"
          value={draft}
          name="input"
          translate="no"
          autoCapitalize="none"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="done"
          aria-invalid={combined !== null}
          aria-describedby={combined === null ? undefined : errorId}
          onChange={(event) => {
            setDraft(event.target.value);
          }}
        />
      </label>
      <button
        type="submit"
        aria-disabled={combined !== null}
        className={`h-11 shrink-0 rounded-control px-3.5 text-[0.9375rem] font-medium outline-machine-ink ${combined === null ? "bg-key hover:bg-key-hover" : "bg-key-off text-key-off-ink"}`}
      >
        Put on tape
      </button>
      <CopyTapeButton />
      {combined !== null && (
        <p
          id={errorId}
          role="alert"
          className="basis-full text-sm text-error-on-machine"
        >
          {combined} is made of several characters, so it doesn’t fit in one
          cell. Remove it to continue.
        </p>
      )}
    </form>
  );
};
