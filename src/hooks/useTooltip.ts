import { type FocusEvent, type PointerEvent, useId, useState } from "react";
import { useDebounceCallback, useEventListener } from "usehooks-ts";
import { TOOLTIP_DELAY } from "@/constants";
import { useTooltipStore } from "@/stores";

interface UseTooltipProps {
  /** For text that does nothing else when it's pressed. */
  readonly opensOnClick?: boolean;
}

interface UseTooltip {
  /** What the tooltip belongs to, while it's open. */
  readonly anchor: HTMLElement | null;
  readonly open: () => void;
  /** Goes on the element that has the tooltip. */
  readonly anchorProps: {
    readonly ref: (element: HTMLElement | null) => void;
    readonly onPointerEnter: (event: PointerEvent) => void;
    readonly onPointerLeave: (event: PointerEvent) => void;
    readonly onFocus: (event: FocusEvent) => void;
    readonly onBlur: () => void;
  };
}

/** Opens by hovering or by keyboard focus. Escape or a press closes it. */
export const useTooltip = ({
  opensOnClick = false,
}: UseTooltipProps = {}): UseTooltip => {
  const [element, setElement] = useState<HTMLElement | null>(null);
  const id = useId();
  const isOpen = useTooltipStore((state) => state.openId === id);
  const openNow = useTooltipStore((state) => state.open);
  const closeNow = useTooltipStore((state) => state.close);
  const openSoon = useDebounceCallback(openNow, TOOLTIP_DELAY.open);
  const closeSoon = useDebounceCallback(closeNow, TOOLTIP_DELAY.close);

  const change = (shouldOpen: boolean): void => {
    openSoon.cancel();
    closeSoon.cancel();

    if (shouldOpen) {
      openNow(id);
    } else {
      closeNow(id);
    }
  };

  useEventListener("keydown", ({ key }) => {
    if (key === "Escape") {
      change(false);
    }
  });
  useEventListener("pointerdown", ({ target }) => {
    const isOnElement = target instanceof Node && element?.contains(target);

    if (!opensOnClick || !isOnElement) {
      change(false);
    }
  });

  return {
    anchor: isOpen ? element : null,
    open: () => {
      change(true);
    },
    anchorProps: {
      ref: setElement,
      // A finger also "enters", but it's there to press.
      onPointerEnter: ({ pointerType }) => {
        if (pointerType === "mouse") {
          closeSoon.cancel();
          openSoon(id);
        }
      },
      // Not at once, so the pointer can move onto the tooltip.
      onPointerLeave: ({ pointerType }) => {
        if (pointerType === "mouse") {
          openSoon.cancel();
          closeSoon(id);
        }
      },
      onFocus: ({ currentTarget }) => {
        if (currentTarget.matches(":focus-visible")) {
          change(true);
        }
      },
      onBlur: () => {
        change(false);
      },
    },
  };
};
