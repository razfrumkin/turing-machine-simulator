import { motion } from "motion/react";
import type { FC } from "react";
import { PaperCell } from "@/components/tape/PaperCell";
import { PrintHead } from "@/components/tape/PrintHead";
import { BASE_STEP_DELAY, TAPE_REACH } from "@/constants";
import { useMachineStore } from "@/stores";
import { formatSymbol } from "@/utils";
import {
  createTape,
  findChangedPosition,
  readTape,
  readTapeWindow,
} from "@/utils/machine";

interface TapeProps {}

const EMPTY_TAPE = createTape("");
const LONGEST_SLIDE = 0.28;
const FASTEST_STRIKE_DELAY = 200;

export const Tape: FC<TapeProps> = () => {
  const session = useMachineStore((state) => state.session);
  const speed = useMachineStore((state) => state.speed);

  const configuration = session?.moment.configuration;
  const tape = configuration?.tape ?? EMPTY_TAPE;
  const changedPosition = session && findChangedPosition(session);
  const contents = readTape(tape);
  const stepDelay = BASE_STEP_DELAY / speed;

  return (
    <div
      role="img"
      aria-label={`Tape: ${contents === "" ? "blank" : contents}. The head reads ${formatSymbol(tape.head)}.`}
      className="relative h-[calc(var(--spacing-cell)*1.95)] overflow-hidden bg-roller"
    >
      {/* The track is one cell wide, so 100% is exactly one cell. */}
      <motion.div
        key={session?.id}
        className="absolute top-[calc(var(--spacing-cell)*0.22)] left-[calc(50%-var(--spacing-cell)/2)] h-[calc(var(--spacing-cell)*1.5)] w-cell"
        initial={false}
        animate={{ x: `${String(tape.position * -100)}%` }}
        transition={{
          // Always settles before the next step begins.
          duration: Math.min(LONGEST_SLIDE, (stepDelay / 1000) * 0.7),
          ease: [0.77, 0, 0.175, 1],
        }}
      >
        {readTapeWindow(tape, TAPE_REACH).map(({ position, symbol }) => (
          <PaperCell
            key={position}
            position={position}
            symbol={symbol}
            isChanged={position === changedPosition}
          />
        ))}
      </motion.div>
      <PrintHead
        stepCount={configuration?.stepCount ?? 0}
        shouldStrike={
          changedPosition !== null && stepDelay >= FASTEST_STRIKE_DELAY
        }
      />
    </div>
  );
};
