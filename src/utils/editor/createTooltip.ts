import type { Tooltip } from "@codemirror/view";
import type { CodeNote } from "@/interfaces";

export const createTooltip = ({ text, start, end }: CodeNote): Tooltip => ({
  pos: start,
  end,
  create: () => {
    const dom = document.createElement("div");
    dom.className = "cm-note";
    dom.textContent = text;

    return { dom, offset: { x: 0, y: 6 } };
  },
});
