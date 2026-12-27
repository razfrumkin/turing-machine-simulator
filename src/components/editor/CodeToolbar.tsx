import { AArrowDown, AArrowUp } from "lucide-react";
import type { FC } from "react";
import { FONT_SIZE } from "@/constants";

interface CodeToolbarProps {
  readonly message: string;
  readonly canCompile: boolean;
  readonly fontSize: number;
  readonly onFontSizeChange: (fontSize: number) => void;
  readonly onCompile: () => void;
}

const SIZE_BUTTON =
  "grid size-11 place-items-center rounded-control hover:bg-ground aria-disabled:cursor-default aria-disabled:text-soft aria-disabled:hover:bg-transparent";

export const CodeToolbar: FC<CodeToolbarProps> = ({
  message,
  canCompile,
  fontSize,
  onFontSizeChange,
  onCompile,
}) => {
  const isSmallest = fontSize <= FONT_SIZE.smallest;
  const isLargest = fontSize >= FONT_SIZE.largest;

  return (
    <div className="flex shrink-0 items-center gap-1 border-b border-rule py-1.5 pr-2.5 pl-4">
      <p role="status" className="min-w-0 flex-1 text-sm text-soft">
        {message}
      </p>
      <button
        type="button"
        className={SIZE_BUTTON}
        aria-label="Smaller text"
        title="Smaller text"
        aria-disabled={isSmallest}
        onClick={() => {
          if (!isSmallest) {
            onFontSizeChange(fontSize - FONT_SIZE.step);
          }
        }}
      >
        <AArrowDown aria-hidden="true" size={20} />
      </button>
      <button
        type="button"
        className={SIZE_BUTTON}
        aria-label="Larger text"
        title="Larger text"
        aria-disabled={isLargest}
        onClick={() => {
          if (!isLargest) {
            onFontSizeChange(fontSize + FONT_SIZE.step);
          }
        }}
      >
        <AArrowUp aria-hidden="true" size={20} />
      </button>
      <button
        type="button"
        className="h-11 rounded-control bg-ink px-4 text-sm font-medium text-sheet transition-[scale] duration-120 ease-out active:scale-97 aria-disabled:cursor-default aria-disabled:opacity-50 motion-reduce:transition-none"
        aria-disabled={!canCompile}
        onClick={canCompile ? onCompile : undefined}
      >
        Compile
      </button>
    </div>
  );
};
