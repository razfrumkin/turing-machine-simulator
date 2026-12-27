import { type FC, type SubmitEvent, useId, useState } from "react";
import { useMachineStore } from "@/stores";
import { findCombinedCharacter } from "@/utils";

interface TapeInputProps {}

export const TapeInput: FC<TapeInputProps> = () => {
  const loadInput = useMachineStore((state) => state.loadInput);
  const [text, setText] = useState(useMachineStore.getState().input);
  const errorId = useId();
  const combined = findCombinedCharacter(text);

  const handleSubmit = (event: SubmitEvent): void => {
    event.preventDefault();

    if (combined === null) {
      loadInput(text);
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
          className="h-11 min-w-0 flex-1 rounded-control bg-key px-3 font-mono text-base outline-machine-ink"
          value={text}
          autoCapitalize="none"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="done"
          aria-invalid={combined !== null}
          aria-describedby={combined === null ? undefined : errorId}
          onChange={(event) => {
            setText(event.target.value);
          }}
        />
      </label>
      <button
        type="submit"
        aria-disabled={combined !== null}
        className={`h-11 rounded-control px-3.5 text-[0.9375rem] font-medium outline-machine-ink ${combined === null ? "bg-key hover:bg-key-hover" : "bg-key-off text-key-off-ink"}`}
      >
        Put on tape
      </button>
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
