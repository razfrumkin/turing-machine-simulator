import type { LucideIcon } from "lucide-react";
import type { FC } from "react";

interface KeyButtonProps {
  readonly label: string;
  readonly icon: LucideIcon;
  readonly isDisabled: boolean;
  readonly isPrimary?: boolean;
  readonly onClick: () => void;
}

/**
 * Uses `aria-disabled` instead of `disabled`. A disabled button drops keyboard
 * focus, which would happen every time the machine halts.
 */
export const KeyButton: FC<KeyButtonProps> = ({
  label,
  icon: Icon,
  isDisabled,
  isPrimary = false,
  onClick,
}) => {
  const enabledColors = isPrimary
    ? "bg-accent text-accent-ink hover:opacity-90"
    : "hover:bg-key active:bg-key";
  const colors = isDisabled
    ? `cursor-default text-key-off-ink ${isPrimary ? "bg-key-off" : ""}`
    : `${enabledColors} active:scale-96`;

  return (
    <button
      type="button"
      className={`flex h-11 items-center justify-center gap-2 rounded-key font-semibold outline-machine-ink transition-[scale,background-color,opacity] duration-120 ease-out @min-[20.5rem]:h-13 ${isPrimary ? "min-w-0 flex-1 desk:w-33 desk:flex-none" : "w-11 shrink-0 @min-[20.5rem]:w-13"} motion-reduce:transition-none ${colors}`}
      aria-label={isPrimary ? undefined : label}
      aria-disabled={isDisabled}
      title={isPrimary ? undefined : label}
      onClick={isDisabled ? undefined : onClick}
    >
      <Icon aria-hidden="true" />
      {isPrimary && label}
    </button>
  );
};
