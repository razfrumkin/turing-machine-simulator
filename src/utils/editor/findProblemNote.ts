import { forEachDiagnostic } from "@codemirror/lint";
import type { EditorState } from "@codemirror/state";
import type { CodeNote } from "@/interfaces";

export const findProblemNote = (
  state: EditorState,
  position: number,
): CodeNote | null => {
  const notes: CodeNote[] = [];

  forEachDiagnostic(state, ({ message }, start, end) => {
    if (start <= position && position <= end) {
      notes.push({ text: message, start, end });
    }
  });

  return notes[0] ?? null;
};
