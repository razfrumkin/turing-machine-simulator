import { type FC, memo } from "react";

interface PaperCellProps {
  readonly position: number;
  readonly symbol: string;
  readonly isChanged: boolean;
  readonly isSelected: boolean;
}

const PaperCellView: FC<PaperCellProps> = ({
  position,
  symbol,
  isChanged,
  isSelected,
}) => (
  <div
    className={`tape-paper absolute top-0 grid h-full w-[calc(100%+0.5px)] place-items-center pt-[0.12em] font-type text-[calc(var(--spacing-cell)*0.66)] leading-none font-bold whitespace-pre ${isChanged ? "text-print-new" : "text-print"}`}
    style={{ left: `${String(position * 100)}%` }}
  >
    {symbol}
    {isSelected && (
      <span className="absolute inset-0 bg-print-new/25 forced-colors:border-4" />
    )}
  </div>
);

/** Most cells stay the same in a step, so they don't need to render again. */
export const PaperCell = memo(PaperCellView);
