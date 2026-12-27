import { motion } from "motion/react";
import { type FC, type MouseEvent, useRef } from "react";
import { PaperCell } from "@/components/tape/PaperCell";
import { PrintHead } from "@/components/tape/PrintHead";
import { BASE_STEP_DELAY, TAPE_REACH } from "@/constants";
import type { useTapeEditor } from "@/hooks";
import { useMachineStore } from "@/stores";
import { formatSymbol } from "@/utils";
import {
  createTape,
  findChangedPosition,
  readTape,
  readTapeWindow,
  readTextWindow,
} from "@/utils/machine";

interface TapeProps {
  readonly editor: ReturnType<typeof useTapeEditor>;
  /** The element that explains how to type on the tape. */
  readonly hintId: string;
}

const EMPTY_TAPE = createTape("");
const LONGEST_SLIDE = 0.28;
const TYPING_SLIDE = 0.12;
const FASTEST_STRIKE_DELAY = 200;

export const Tape: FC<TapeProps> = ({ editor, hintId }) => {
  const { edit } = editor;
  const trackRef = useRef<HTMLDivElement>(null);
  const session = useMachineStore((state) => state.session);
  const speed = useMachineStore((state) => state.speed);

  const configuration = session?.moment.configuration;
  const tape = configuration?.tape ?? EMPTY_TAPE;
  const changedPosition = session && findChangedPosition(session);
  const contents = readTape(tape);
  const stepDelay = BASE_STEP_DELAY / speed;
  const center = edit === null ? tape.position : edit.origin + edit.end;
  const cells =
    edit === null
      ? readTapeWindow(tape, TAPE_REACH)
      : readTextWindow(edit.text, edit.origin, center, TAPE_REACH);

  const isSelected = (position: number): boolean =>
    edit !== null &&
    position >= edit.origin + edit.start &&
    position < edit.origin + edit.end;

  const handleMouseDown = (event: MouseEvent<HTMLInputElement>): void => {
    const cellWidth = trackRef.current?.offsetWidth ?? 0;

    if (event.button !== 0 || cellWidth === 0) {
      return;
    }

    // The field would put the cursor by its own invisible text.
    event.preventDefault();
    const { left, width } = event.currentTarget.getBoundingClientRect();
    const distance = event.clientX - left - width / 2;
    editor.placeCursor(
      event.currentTarget,
      center + Math.round(distance / cellWidth),
    );
  };

  return (
    <div className="relative h-[calc(var(--spacing-cell)*1.95)] overflow-hidden bg-roller">
      <input
        aria-label="Tape input"
        aria-describedby={hintId}
        name="tape"
        className="peer absolute inset-0 z-1 size-full cursor-text text-base opacity-0 read-only:cursor-default"
        value={editor.text}
        readOnly={editor.isLocked}
        translate="no"
        autoCapitalize="none"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="done"
        onMouseDown={handleMouseDown}
        onFocus={editor.handleFocus}
        onSelect={editor.handleSelect}
        onChange={editor.handleChange}
        onKeyDown={editor.handleKeyDown}
        onBlur={editor.handleBlur}
      />
      <div
        role="img"
        aria-label={`Tape: ${contents === "" ? "blank" : contents}. The head reads ${formatSymbol(tape.head)}.`}
        className="absolute inset-0 -outline-offset-3 outline-machine-ink peer-focus-visible:outline-3"
      >
        {/* The track is one cell wide, so 100% is exactly one cell. */}
        <motion.div
          ref={trackRef}
          className="absolute top-[calc(var(--spacing-cell)*0.22)] left-[calc(50%-var(--spacing-cell)/2)] h-[calc(var(--spacing-cell)*1.5)] w-cell"
          initial={false}
          animate={{ x: `${String(center * -100)}%` }}
          transition={{
            // Always settles before the next step begins.
            duration:
              edit === null
                ? Math.min(LONGEST_SLIDE, (stepDelay / 1000) * 0.7)
                : TYPING_SLIDE,
            ease: [0.77, 0, 0.175, 1],
          }}
        >
          {cells.map(({ position, symbol }) => (
            <PaperCell
              key={position}
              position={position}
              symbol={symbol}
              isChanged={edit === null && position === changedPosition}
              isSelected={isSelected(position)}
            />
          ))}
        </motion.div>
        <PrintHead
          stepCount={configuration?.stepCount ?? 0}
          shouldStrike={
            changedPosition !== null && stepDelay >= FASTEST_STRIKE_DELAY
          }
        />
        {edit !== null && (
          <div className="absolute top-[31%] left-[calc(50%-var(--spacing-cell)/2)] h-[38%] -translate-x-1/2 border-l-3 border-print-new" />
        )}
      </div>
    </div>
  );
};
