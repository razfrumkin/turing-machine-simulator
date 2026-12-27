import type { FC, ReactNode } from "react";
import { Tooltip } from "@/components/shared/Tooltip";
import { useTooltip } from "@/hooks";

interface IconButtonProps {
  /** The accessible name, and the text of the tooltip. */
  readonly label: string;
  readonly isDisabled?: boolean;
  readonly className: string;
  readonly children: ReactNode;
  readonly onClick: () => void;
}

/**
 * Uses `aria-disabled` instead of `disabled`, so it keeps the keyboard focus
 * when it can't be used anymore.
 */
export const IconButton: FC<IconButtonProps> = ({
  label,
  isDisabled = false,
  className,
  children,
  onClick,
}) => {
  const { anchor, anchorProps } = useTooltip();
  const { onPointerEnter, onPointerLeave } = anchorProps;

  return (
    <>
      <button
        type="button"
        aria-label={label}
        aria-disabled={isDisabled}
        className={className}
        onClick={isDisabled ? undefined : onClick}
        {...anchorProps}
      >
        {children}
      </button>
      {anchor !== null && (
        <Tooltip
          anchor={anchor}
          text={label}
          onPointerEnter={onPointerEnter}
          onPointerLeave={onPointerLeave}
        />
      )}
    </>
  );
};
