import {
  type ChangeEvent,
  type KeyboardEvent,
  type SyntheticEvent,
  useState,
} from "react";
import { useMediaQuery } from "usehooks-ts";
import type { TapeEdit } from "@/interfaces";
import { useMachineStore } from "@/stores";
import { findCombinedCharacter } from "@/utils";
import { findContentStart, readTape } from "@/utils/machine";

type InputEvent = SyntheticEvent<HTMLInputElement>;

interface UseTapeEditor {
  /** `null` when nobody is typing. */
  readonly edit: TapeEdit | null;
  /** A character that was just refused, because it needs several cells. */
  readonly refused: string | null;
  readonly text: string;
  readonly isLocked: boolean;
  /** Moves the cursor to a place on the tape. */
  readonly placeCursor: (field: HTMLInputElement, position: number) => void;
  readonly handleFocus: (event: InputEvent) => void;
  readonly handleSelect: (event: InputEvent) => void;
  readonly handleChange: (event: ChangeEvent<HTMLInputElement>) => void;
  readonly handleKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
  readonly handleBlur: () => void;
}

const countSymbols = (text: string): number => Array.from(text).length;

/** The field counts an emoji as two characters, but it's one symbol. */
const readSelection = (
  { selectionStart, selectionEnd }: HTMLInputElement,
  text: string,
): Pick<TapeEdit, "start" | "end"> => ({
  start: countSymbols(text.slice(0, selectionStart ?? text.length)),
  end: countSymbols(text.slice(0, selectionEnd ?? text.length)),
});

/** Typing on the tape. A text field does the work, and the tape shows it. */
export const useTapeEditor = (): UseTapeEditor => {
  const session = useMachineStore((state) => state.session);
  const isLocked = useMachineStore((state) => state.isRunning);
  const input = useMachineStore((state) => state.input);
  const loadInput = useMachineStore((state) => state.loadInput);
  const isTouch = useMediaQuery("(pointer: coarse)");
  const [edit, setEdit] = useState<TapeEdit | null>(null);
  const [refused, setRefused] = useState<string | null>(null);

  // At the start, blanks in front of the input matter. Later, they don't.
  const tape = session?.moment.previous
    ? session.moment.configuration.tape
    : null;
  const contents = tape === null ? input : readTape(tape);
  const text = edit?.text ?? contents;

  const findOrigin = (): number =>
    edit?.origin ?? (tape === null ? 0 : findContentStart(tape));

  const update = (field: HTMLInputElement, newText: string): void => {
    if (!isLocked) {
      setEdit({
        text: newText,
        origin: findOrigin(),
        ...readSelection(field, newText),
      });
    }
  };

  const stop = (): void => {
    setEdit(null);
    setRefused(null);
  };

  return {
    edit,
    refused,
    text,
    isLocked,
    placeCursor: (field, position) => {
      if (isLocked) {
        return;
      }

      const index = Math.max(0, position - findOrigin());
      const offset = Array.from(text).slice(0, index).join("").length;
      field.setSelectionRange(offset, offset);
      field.focus();
      update(field, text);
    },
    handleFocus: ({ currentTarget }) => {
      update(currentTarget, text);
    },
    handleSelect: ({ currentTarget }) => {
      // Enter and Escape stop the typing, but the field keeps the focus.
      if (edit !== null) {
        update(currentTarget, text);
      }
    },
    handleChange: ({ currentTarget }) => {
      const combined = findCombinedCharacter(currentTarget.value);
      setRefused(combined);

      if (combined === null) {
        update(currentTarget, currentTarget.value);
      }
    },
    handleKeyDown: ({ key, currentTarget, nativeEvent }) => {
      if (isLocked || nativeEvent.isComposing) {
        return;
      }

      if (key === "Enter") {
        // Closes the phone's keyboard, which can cover Run. Leaving the field
        // puts changed text on the tape by itself.
        if (isTouch) {
          currentTarget.blur();
        }

        if (!isTouch || text === contents) {
          loadInput(text);
        }

        stop();
      } else if (key === "Escape") {
        stop();
      } else if (edit === null && key !== "Tab" && key !== "Shift") {
        update(currentTarget, text);
      }
    },
    handleBlur: () => {
      if (text !== contents) {
        loadInput(text);
      }

      stop();
    },
  };
};
