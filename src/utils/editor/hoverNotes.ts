import { hoverTooltip } from "@codemirror/view";
import { createTooltip } from "@/utils/editor/createTooltip";
import { CURSOR_NOTE_FIELD } from "@/utils/editor/cursorNoteField";
import { findConstantNote } from "@/utils/editor/findConstantNote";
import { findProblemNote } from "@/utils/editor/findProblemNote";

export const HOVER_NOTES = hoverTooltip(
  ({ state }, position) => {
    const note =
      findProblemNote(state, position) ?? findConstantNote(state, position);
    const isAlreadyShown =
      state.field(CURSOR_NOTE_FIELD)?.start === note?.start;

    return note === null || isAlreadyShown ? null : createTooltip(note);
  },
  {
    hoverTime: 150,
    // A click opens the cursor's own tooltip in the same place.
    hideOn: ({ docChanged, selection }) =>
      docChanged || selection !== undefined,
  },
);
