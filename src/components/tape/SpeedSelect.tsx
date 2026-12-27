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
      className="size-11 shrink-0 appearance-none rounded-key bg-key text-center font-semibold outline-machine-ink [text-align-last:center] hover:bg-key-hover @min-[20.5rem]:size-13"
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
