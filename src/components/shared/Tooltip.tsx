import { type FC, type PointerEvent, useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useEventListener } from "usehooks-ts";

interface TooltipProps {
  readonly anchor: HTMLElement;
  readonly text: string;
  /** For names from the user's code. */
  readonly isName?: boolean;
  readonly onPointerEnter: (event: PointerEvent) => void;
  readonly onPointerLeave: (event: PointerEvent) => void;
}

const GAP = 8;

/**
 * Hidden from screen readers, because what it belongs to already says the same.
 * It's outside the rest of the page, so no panel can cut it off.
 */
export const Tooltip: FC<TooltipProps> = ({
  anchor,
  text,
  isName = false,
  onPointerEnter,
  onPointerLeave,
}) => {
  const ref = useRef<HTMLDivElement>(null);

  const place = (): void => {
    const tooltip = ref.current;

    if (tooltip === null) {
      return;
    }

    const { left, width, top, bottom } = anchor.getBoundingClientRect();
    const { offsetWidth, offsetHeight } = tooltip;
    const furthest = window.innerWidth - offsetWidth - GAP;
    const centered = left + (width - offsetWidth) / 2;
    const below = bottom + GAP;
    const fitsBelow = below + offsetHeight + GAP <= window.innerHeight;
    tooltip.style.left = `${String(Math.max(GAP, Math.min(centered, furthest)))}px`;
    tooltip.style.top = `${String(fitsBelow ? below : Math.max(GAP, top - offsetHeight - GAP))}px`;
  };

  // After every change, because the text can change while it's open.
  useLayoutEffect(place);
  useEventListener("resize", place);

  return createPortal(
    <div
      ref={ref}
      aria-hidden="true"
      translate={isName ? "no" : undefined}
      className={`fixed z-30 max-h-[50dvh] w-max max-w-[min(20rem,calc(100vw-1rem))] overflow-y-auto rounded-[0.625rem] border border-tooltip-border bg-tooltip px-3 py-2 text-tooltip-ink shadow-[0_6px_20px_rgb(0_0_0/0.2)] transition-opacity duration-120 ease-out wrap-anywhere motion-reduce:transition-none starting:opacity-0 ${isName ? "font-type font-bold" : "text-sm"}`}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
    >
      {text}
    </div>,
    document.body,
  );
};
