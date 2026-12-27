import type { Diagnostic } from "@compiler";
import { EditorView } from "@codemirror/view";
import { describeProblem } from "@/utils/describeProblem";
import { setCursorNote } from "@/utils/editor/setCursorNote";

/** Moves to a problem without taking focus, which would open a keyboard. */
export const showProblem = (
  view: EditorView,
  { problem, span }: Diagnostic,
): void => {
  const { start, end } = span;

  view.dispatch({
    selection: { anchor: start },
    effects: [
      EditorView.scrollIntoView(start, { y: "center" }),
      setCursorNote.of({ text: describeProblem(problem), start, end }),
    ],
  });
};
