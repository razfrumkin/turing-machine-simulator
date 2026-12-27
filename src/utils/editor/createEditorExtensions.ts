import { closeBrackets, closeBracketsKeymap } from "@codemirror/autocomplete";
import {
  defaultKeymap,
  history,
  historyKeymap,
  indentWithTab,
} from "@codemirror/commands";
import { indentUnit } from "@codemirror/language";
import { linter, nextDiagnostic } from "@codemirror/lint";
import { EditorState, type Extension } from "@codemirror/state";
import { EditorView, keymap, lineNumbers } from "@codemirror/view";
import { ACTIVE_CASE_FIELD } from "@/utils/editor/activeCaseField";
import { CURSOR_NOTE_FIELD } from "@/utils/editor/cursorNoteField";
import { EDITOR_THEME } from "@/utils/editor/editorTheme";
import { HOVER_NOTES } from "@/utils/editor/hoverNotes";
import { INDENT_BLOCKS } from "@/utils/editor/indentBlocks";
import { setCursorNote } from "@/utils/editor/setCursorNote";
import { SYNTAX_FIELD } from "@/utils/editor/syntaxField";

interface CreateEditorExtensionsProps {
  readonly onChange: (source: string) => void;
}

export const createEditorExtensions = ({
  onChange,
}: CreateEditorExtensionsProps): Extension => [
  lineNumbers(),
  history(),
  closeBrackets(),
  EditorState.languageData.of(() => [
    { closeBrackets: { brackets: ["{", "#"] } },
  ]),
  indentUnit.of("    "),
  INDENT_BLOCKS,
  keymap.of([
    ...closeBracketsKeymap,
    ...defaultKeymap,
    ...historyKeymap,
    { key: "F8", run: nextDiagnostic },
    indentWithTab,
  ]),
  SYNTAX_FIELD,
  ACTIVE_CASE_FIELD,
  // Only for the underlines. The tooltips are our own, shared with constants.
  linter(null, { tooltipFilter: () => [] }),
  CURSOR_NOTE_FIELD,
  HOVER_NOTES,
  EDITOR_THEME,
  EditorView.contentAttributes.of({
    tabindex: "0",
    "aria-label": "Code",
    "aria-description": "Press Escape, then Tab, to leave the editor.",
  }),
  EditorView.focusChangeEffect.of((_, isFocusing) =>
    isFocusing ? null : setCursorNote.of(null),
  ),
  EditorView.updateListener.of(({ view, state, startState, docChanged }) => {
    if (docChanged) {
      onChange(state.doc.toString());
    }

    const note = state.field(CURSOR_NOTE_FIELD);

    if (note !== null && note !== startState.field(CURSOR_NOTE_FIELD)) {
      const line = String(state.doc.lineAt(note.start).number);
      view.dispatch({
        effects: EditorView.announce.of(`Line ${line}: ${note.text}`),
      });
    }
  }),
];
