import type { FC } from "react";
import { Tooltip } from "@/components/shared";
import { SPEEDS } from "@/constants";
import { useTooltip } from "@/hooks";
import { useMachineStore } from "@/stores";

interface SpeedSelectProps {}

export const SpeedSelect: FC<SpeedSelectProps> = () => {
  const speed = useMachineStore((state) => state.speed);
  const { anchor, anchorProps } = useTooltip();
  const setSpeed = useMachineStore((state) => state.setSpeed);

  return (
    <>
      <select
        aria-label="Speed"
        name="speed"
        className="size-11 shrink-0 appearance-none rounded-key text-center font-semibold outline-machine-ink [text-align-last:center] hover:bg-key @min-[20.5rem]:size-13"
        {...anchorProps}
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
      {anchor !== null && (
        <Tooltip
          anchor={anchor}
          text="Speed"
          onPointerEnter={anchorProps.onPointerEnter}
          onPointerLeave={anchorProps.onPointerLeave}
        />
      )}
    </>
  );
};
