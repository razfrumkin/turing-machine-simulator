import { type FC, useId, useState } from "react";
import { useMediaQuery } from "usehooks-ts";
import { ConsolePanel } from "@/components/console";
import { CodePanel } from "@/components/editor";
import { AboutPanel, GuidePanel } from "@/components/tutorial";
import { PanelResizer } from "@/components/workspace/PanelResizer";
import { PanelTabs } from "@/components/workspace/PanelTabs";
import { SplitLayout } from "@/components/workspace/SplitLayout";
import { DESKTOP_QUERY } from "@/constants";
import { PanelType } from "@/enums";
import type { Compiler } from "@/interfaces";

interface WorkspaceProps {
  readonly compiler: Compiler | null;
}

const SIDE_PANELS = [PanelType.Console, PanelType.Guide, PanelType.About];
const SIDE_PANEL =
  "min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain bg-sheet -outline-offset-4 desk:col-start-2";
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

  // Where it is on the screen, so the keyboard follows the same order.
  const tabs = (
    <PanelTabs
      panels={isDesktop ? SIDE_PANELS : ALL_PANELS}
      selected={selected}
      getTabId={getTabId}
      getPanelId={getPanelId}
      onSelect={setChosen}
    />
  );

  return (
    <SplitLayout>
      {!isDesktop && tabs}
      {/* Hidden instead of removed, which keeps the cursor and undo history. */}
      <div
        id={getPanelId(PanelType.Code)}
        role={isDesktop ? undefined : "tabpanel"}
        aria-labelledby={isDesktop ? undefined : getTabId(PanelType.Code)}
        className={`min-h-0 min-w-0 flex-1 flex-col border-rule desk:col-start-1 desk:row-span-2 desk:row-start-1 desk:border-r ${isCodeVisible ? "flex" : "hidden"}`}
      >
        <CodePanel compiler={compiler} />
      </div>
      {isDesktop && tabs}
      <div
        id={getPanelId(PanelType.Console)}
        role="tabpanel"
        tabIndex={0}
        aria-labelledby={getTabId(PanelType.Console)}
        className={`${SIDE_PANEL} flex-col-reverse ${selected === PanelType.Console ? "flex" : "hidden"}`}
      >
        <ConsolePanel />
      </div>
      <div
        id={getPanelId(PanelType.Guide)}
        role="tabpanel"
        tabIndex={0}
        aria-labelledby={getTabId(PanelType.Guide)}
        className={`${SIDE_PANEL} ${selected === PanelType.Guide ? "" : "hidden"}`}
      >
        <GuidePanel compiler={compiler} />
      </div>
      <div
        id={getPanelId(PanelType.About)}
        role="tabpanel"
        tabIndex={0}
        aria-labelledby={getTabId(PanelType.About)}
        className={`${SIDE_PANEL} ${selected === PanelType.About ? "" : "hidden"}`}
      >
        <AboutPanel />
      </div>
      <PanelResizer />
    </SplitLayout>
  );
};
