import type { FC, KeyboardEvent } from "react";
import { PanelType } from "@/enums";

interface PanelTabsProps {
  readonly panels: readonly PanelType[];
  readonly selected: PanelType;
  readonly getTabId: (panel: PanelType) => string;
  readonly getPanelId: (panel: PanelType) => string;
  readonly onSelect: (panel: PanelType) => void;
}

const PANEL_LABELS: Readonly<Record<PanelType, string>> = {
  [PanelType.Code]: "Code",
  [PanelType.Console]: "Console",
  [PanelType.Guide]: "Guide",
  [PanelType.About]: "About",
};

export const PanelTabs: FC<PanelTabsProps> = ({
  panels,
  selected,
  getTabId,
  getPanelId,
  onSelect,
}) => {
  const findTarget = (key: string): PanelType | undefined => {
    const index = panels.indexOf(selected);

    switch (key) {
      case "ArrowLeft":
        return panels.at(index - 1);
      case "ArrowRight":
        return panels[(index + 1) % panels.length];
      case "Home":
        return panels[0];
      case "End":
        return panels.at(-1);
      default:
        return undefined;
    }
  };

  const handleKeyDown = (event: KeyboardEvent): void => {
    const target = findTarget(event.key);

    if (target !== undefined) {
      event.preventDefault();
      onSelect(target);
      document.getElementById(getTabId(target))?.focus();
    }
  };

  return (
    <div
      role="tablist"
      aria-label="Panels"
      className="flex shrink-0 overflow-x-auto border-b border-rule bg-sheet px-2 desk:col-start-2"
    >
      {panels.map((panel) => (
        <button
          key={panel}
          type="button"
          role="tab"
          id={getTabId(panel)}
          aria-selected={panel === selected}
          aria-controls={getPanelId(panel)}
          tabIndex={panel === selected ? 0 : -1}
          className="h-12 shrink-0 border-b-3 border-transparent px-3.5 font-medium text-soft outline-offset-[-4px] aria-selected:border-code-keyword aria-selected:text-ink"
          onClick={() => {
            onSelect(panel);
          }}
          onKeyDown={handleKeyDown}
        >
          {PANEL_LABELS[panel]}
        </button>
      ))}
    </div>
  );
};
