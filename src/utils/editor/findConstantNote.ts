import type { EditorState } from "@codemirror/state";
import type { CodeNote } from "@/interfaces";
import { SYNTAX_FIELD } from "@/utils/editor/syntaxField";

export const findConstantNote = (
  state: EditorState,
  position: number,
): CodeNote | null => {
  for (const { kind, span } of state.field(SYNTAX_FIELD).tokens) {
    if (
      kind.type === "constant" &&
      span.start <= position &&
      position <= span.end
    ) {
      const { start, end } = span;
      const name = state.sliceDoc(start, end);

      return { text: `${name} is '${kind.symbol}'`, start, end };
    }
  }

  return null;
};
