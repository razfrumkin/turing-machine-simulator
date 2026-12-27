import type { SyntaxToken } from "@compiler";
import { StateField } from "@codemirror/state";
import { Decoration, type DecorationSet, EditorView } from "@codemirror/view";
import type { Compiler } from "@/interfaces";
import { setTokenizer } from "@/utils/editor/setTokenizer";

interface HighlightedCode {
  /** `null` until the compiler has loaded. The code has no colors yet. */
  readonly tokenize: Compiler["tokenize"] | null;
  readonly tokens: readonly SyntaxToken[];
  readonly decorations: DecorationSet;
}

const MARKS: Readonly<Record<SyntaxToken["kind"]["type"], Decoration>> = {
  comment: Decoration.mark({ class: "cm-comment" }),
  keyword: Decoration.mark({ class: "cm-keyword" }),
  character: Decoration.mark({ class: "cm-character" }),
  constant: Decoration.mark({ class: "cm-constant" }),
};

export const SYNTAX_FIELD = StateField.define<HighlightedCode>({
  create: () => ({ tokenize: null, tokens: [], decorations: Decoration.none }),
  update: (value, transaction) => {
    const tokenize =
      transaction.effects.find((effect) => effect.is(setTokenizer))?.value ??
      value.tokenize;

    if (
      tokenize === null ||
      (tokenize === value.tokenize && !transaction.docChanged)
    ) {
      return value;
    }

    const { tokens } = tokenize(transaction.newDoc.toString());

    return {
      tokenize,
      tokens,
      decorations: Decoration.set(
        tokens.map(({ kind, span }) =>
          MARKS[kind.type].range(span.start, span.end),
        ),
      ),
    };
  },
  provide: (field) =>
    EditorView.decorations.from(field, ({ decorations }) => decorations),
});
