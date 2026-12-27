import type { FC } from "react";
import { SPEEDS } from "@/constants";
import { useMachineStore } from "@/stores";

interface SpeedSelectProps {}

export const SpeedSelect: FC<SpeedSelectProps> = () => {
  const speed = useMachineStore((state) => state.speed);
  const setSpeed = useMachineStore((state) => state.setSpeed);

  return (
    <select
      aria-label="Speed"
      title="Speed"
      className="h-14 min-w-0 appearance-none rounded-key border border-key-border bg-key text-center font-semibold outline-machine-ink [text-align-last:center] hover:bg-key-hover desk:h-13 desk:w-16"
      value={speed}
      onChange={(event) => {
        const chosen = SPEEDS.find(
          (option) => String(option) === event.target.value,
        );

        if (chosen !== undefined) {
          setSpeed(chosen);
        }
      }}
    >
      {SPEEDS.map((option) => (
        <option
          key={option}
          value={option}
          className="bg-machine text-machine-ink"
        >
          {option}×
        </option>
      ))}
    </select>
  );
};
