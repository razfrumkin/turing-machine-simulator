import { type FC, useId, useState } from "react";
import { useMediaQuery } from "usehooks-ts";
import { ConsolePanel } from "@/components/console";
import { CodePanel } from "@/components/editor";
import { PanelTabs } from "@/components/workspace/PanelTabs";
import { DESKTOP_QUERY } from "@/constants";
import { PanelType } from "@/enums";
import type { Compiler } from "@/interfaces";

interface WorkspaceProps {
  readonly compiler: Compiler | null;
}

const SIDE_PANELS = [PanelType.Console];
const ALL_PANELS = [PanelType.Code, ...SIDE_PANELS];

/**
 * On a phone every panel is a tab. On a desktop the code is always visible, and
 * only the panels beside it are tabs.
 */
export const Workspace: FC<WorkspaceProps> = ({ compiler }) => {
  const id = useId();
  const isDesktop = useMediaQuery(DESKTOP_QUERY);
  const [chosen, setChosen] = useState<PanelType>(PanelType.Code);

  const selected =
    isDesktop && chosen === PanelType.Code ? PanelType.Console : chosen;
  const getTabId = (panel: PanelType): string => `${id}-${panel}-tab`;
  const getPanelId = (panel: PanelType): string => `${id}-${panel}-panel`;
  const isCodeVisible = isDesktop || selected === PanelType.Code;

  return (
    <div className="flex min-h-56 flex-1 flex-col desk:grid desk:grid-cols-[58fr_42fr] desk:grid-rows-[auto_minmax(0,1fr)]">
      <PanelTabs
        panels={isDesktop ? SIDE_PANELS : ALL_PANELS}
        selected={selected}
        getTabId={getTabId}
        getPanelId={getPanelId}
        onSelect={setChosen}
      />
      {/* Hidden instead of removed, which keeps the cursor and undo history. */}
      <div
        id={getPanelId(PanelType.Code)}
        role={isDesktop ? undefined : "tabpanel"}
        aria-labelledby={isDesktop ? undefined : getTabId(PanelType.Code)}
        className={`min-h-0 min-w-0 flex-1 flex-col border-rule desk:col-start-1 desk:row-span-2 desk:row-start-1 desk:border-r ${isCodeVisible ? "flex" : "hidden"}`}
      >
        <CodePanel compiler={compiler} />
      </div>
      <div
        id={getPanelId(PanelType.Console)}
        role="tabpanel"
        aria-labelledby={getTabId(PanelType.Console)}
        className={`min-h-0 min-w-0 flex-1 flex-col desk:col-start-2 ${selected === PanelType.Console ? "flex" : "hidden"}`}
      >
        <ConsolePanel />
      </div>
    </div>
  );
};
