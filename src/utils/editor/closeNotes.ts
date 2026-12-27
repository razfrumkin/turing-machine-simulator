import { closeHoverTooltips, type EditorView } from "@codemirror/view";
import { setCursorNote } from "@/utils/editor/setCursorNote";

export const closeNotes = (view: EditorView): void => {
  view.dispatch({ effects: [closeHoverTooltips, setCursorNote.of(null)] });
};
