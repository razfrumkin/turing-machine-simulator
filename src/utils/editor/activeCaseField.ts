import type { Span } from "@compiler";
import { StateField, type Text } from "@codemirror/state";
import { Decoration, type DecorationSet, EditorView } from "@codemirror/view";
import { setActiveCase } from "@/utils/editor/setActiveCase";

const ACTIVE_LINE = Decoration.line({ class: "cm-activeCase" });

const markLines = (doc: Text, span: Span | null): DecorationSet => {
  if (span === null || span.end > doc.length) {
    return Decoration.none;
  }

  const first = doc.lineAt(span.start).number;
  const last = doc.lineAt(span.end).number;

  return Decoration.set(
    Array.from({ length: last - first + 1 }, (_, index) =>
      ACTIVE_LINE.range(doc.line(first + index).from),
    ),
  );
};

export const ACTIVE_CASE_FIELD = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update: (lines, transaction) => {
    const effect = transaction.effects.find((item) => item.is(setActiveCase));

    if (effect !== undefined) {
      return markLines(transaction.newDoc, effect.value);
    }

    return transaction.docChanged ? Decoration.none : lines;
  },
  provide: (field) => EditorView.decorations.from(field),
});
