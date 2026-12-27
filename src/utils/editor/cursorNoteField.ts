import { StateField } from "@codemirror/state";
import { showTooltip } from "@codemirror/view";
import type { CodeNote } from "@/interfaces";
import { createTooltip } from "@/utils/editor/createTooltip";
import { findConstantNote } from "@/utils/editor/findConstantNote";
import { findProblemNote } from "@/utils/editor/findProblemNote";
import { setCursorNote } from "@/utils/editor/setCursorNote";

/**
 * The tooltip for the place the cursor was moved to. It makes the messages
 * work without hovering, by tap and by keyboard.
 */
export const CURSOR_NOTE_FIELD = StateField.define<CodeNote | null>({
  create: () => null,
  update: (note, transaction) => {
    const effect = transaction.effects.find((item) => item.is(setCursorNote));

    if (effect !== undefined) {
      return effect.value;
    }

    // It would be in the way while typing.
    if (transaction.docChanged) {
      return null;
    }

    if (transaction.selection === undefined) {
      return note;
    }

    const { empty, head } = transaction.selection.main;

    if (!empty) {
      return null;
    }

    const problem = findProblemNote(transaction.startState, head);

    // Moving through the code by keyboard would open one at every constant.
    return problem === null && transaction.isUserEvent("select.pointer")
      ? findConstantNote(transaction.startState, head)
      : problem;
  },
  provide: (field) =>
    showTooltip.from(field, (note) =>
      note === null ? null : createTooltip(note),
    ),
});
