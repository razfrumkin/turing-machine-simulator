import { type FC, type KeyboardEvent, type PointerEvent, useRef } from "react";
import { Tooltip } from "@/components/shared";
import { PANEL_SPLIT } from "@/constants";
import { useTooltip } from "@/hooks";
import { useSettingsStore } from "@/stores";

interface PanelResizerProps {}

const KEY_CHANGES: ReadonlyMap<string, number> = new Map([
  ["ArrowLeft", -PANEL_SPLIT.step],
  ["ArrowDown", -PANEL_SPLIT.step],
  ["ArrowRight", PANEL_SPLIT.step],
  ["ArrowUp", PANEL_SPLIT.step],
]);

/**
 * The line between the panels. It's a slider for the keyboard and for screen
 * readers, but it handles the pointer itself, because Safari ignores the
 * pointer on a slider's handle that is this tall.
 */
export const PanelResizer: FC<PanelResizerProps> = () => {
  const split = useSettingsStore((state) => state.split);
  const { anchor, anchorProps } = useTooltip();
  const setSplit = useSettingsStore((state) => state.setSplit);
  /** From the split to where the handle was grabbed, so it doesn't jump. */
  const grabOffset = useRef<number | null>(null);

  const resize = (percent: number): void => {
    setSplit(
      Math.min(PANEL_SPLIT.largest, Math.max(PANEL_SPLIT.smallest, percent)),
    );
  };

  const readPointer = (event: PointerEvent<HTMLInputElement>): number => {
    const layout = event.currentTarget.parentElement?.getBoundingClientRect();

    return layout === undefined
      ? split
      : ((event.clientX - layout.left) / layout.width) * 100;
  };

  const handlePointerDown = (event: PointerEvent<HTMLInputElement>): void => {
    if (event.button === 0) {
      event.currentTarget.setPointerCapture(event.pointerId);
      grabOffset.current = readPointer(event) - split;
    }
  };

  const handlePointerMove = (event: PointerEvent<HTMLInputElement>): void => {
    if (grabOffset.current !== null) {
      resize(readPointer(event) - grabOffset.current);
    }
  };

  const handlePointerEnd = (): void => {
    grabOffset.current = null;
  };

  const handleKeyDown = (event: KeyboardEvent): void => {
    const change = KEY_CHANGES.get(event.key);

    if (change !== undefined) {
      event.preventDefault();
      resize(split + change);
    }
  };

  return (
    <>
      <input
        type="range"
        aria-label="Width of the code"
        name="code-width"
        aria-valuetext={`${String(Math.round(split))}%`}
        className="absolute inset-y-0 left-[calc(var(--split)-0.25rem)] m-0 hidden h-full w-4 cursor-col-resize touch-none appearance-none bg-transparent outline-none hover:shadow-[inset_0.25rem_0_0_var(--color-code-keyword)] focus-visible:shadow-[inset_0.25rem_0_0_var(--color-code-keyword)] active:shadow-[inset_0.25rem_0_0_var(--color-code-keyword)] desk:block pointer-coarse:w-11 [&::-moz-range-thumb]:opacity-0 [&::-webkit-slider-thumb]:appearance-none"
        min={PANEL_SPLIT.smallest}
        max={PANEL_SPLIT.largest}
        step="any"
        value={split}
        // Stops the slider's own dragging, and selecting text on the way.
        onMouseDown={(event) => {
          event.preventDefault();
        }}
        {...anchorProps}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onLostPointerCapture={handlePointerEnd}
        onKeyDown={handleKeyDown}
        // Home, End, and what assistive technology sets.
        onChange={(event) => {
          if (grabOffset.current === null) {
            resize(event.target.valueAsNumber);
          }
        }}
      />
      {anchor !== null && (
        <Tooltip
          anchor={anchor}
          text="Drag to resize"
          onPointerEnter={anchorProps.onPointerEnter}
          onPointerLeave={anchorProps.onPointerLeave}
        />
      )}
    </>
  );
};
