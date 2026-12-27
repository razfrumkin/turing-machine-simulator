import type { CSSProperties, FC, ReactNode } from "react";
import { WORKSPACE_ID } from "@/constants";
import { useSettingsStore } from "@/stores";

interface SplitLayoutProps {
  readonly children: ReactNode;
}

/** Separate from the panels, so dragging the divider doesn't render them. */
export const SplitLayout: FC<SplitLayoutProps> = ({ children }) => {
  const split = useSettingsStore((state) => state.split);
  const style: CSSProperties & Record<"--split", string> = {
    "--split": `${String(split)}%`,
  };

  return (
    <div
      id={WORKSPACE_ID}
      tabIndex={-1}
      style={style}
      className="relative flex min-h-56 short:min-h-0 flex-1 flex-col short:col-start-2 short:row-span-4 short:row-start-1 desk:grid desk:grid-cols-[var(--split)_minmax(0,1fr)] desk:grid-rows-[auto_minmax(0,1fr)]"
    >
      {children}
    </div>
  );
};
