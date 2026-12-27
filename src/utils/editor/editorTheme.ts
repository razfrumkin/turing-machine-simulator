import { EditorView } from "@codemirror/view";

/** CodeMirror adds its own styles last, so plain CSS couldn't override them. */
export const EDITOR_THEME = EditorView.theme({
  "&": { height: "100%", fontSize: "var(--editor-font-size)" },
  "&.cm-focused": { outline: "none" },
  // The focus ring. An outline would be hidden behind the line numbers.
  "&.cm-focused::after": {
    content: "''",
    position: "absolute",
    inset: "0",
    zIndex: "201",
    border: "2px solid var(--color-code-keyword)",
    pointerEvents: "none",
  },
  ".cm-scroller": {
    fontFamily: "var(--font-mono)",
    lineHeight: "1.65",
    overscrollBehavior: "contain",
  },
  ".cm-content": {
    padding: "0.5rem 0 1.5rem",
    caretColor: "var(--color-ink)",
  },
  ".cm-line": { padding: "0 1rem 0 0.25rem" },
  ".cm-content ::selection, .cm-content::selection": {
    backgroundColor: "var(--color-code-selection)",
  },
  ".cm-gutters": {
    backgroundColor: "var(--color-sheet)",
    border: "none",
    color: "var(--color-soft)",
  },
  ".cm-lineNumbers .cm-gutterElement": {
    minWidth: "2.75em",
    padding: "0 0.75em 0 0.5em",
  },
  ".cm-comment": { color: "var(--color-soft)" },
  ".cm-keyword": { color: "var(--color-code-keyword)", fontWeight: "600" },
  ".cm-character": { color: "var(--color-code-character)" },
  ".cm-constant": { color: "var(--color-code-constant)" },
  ".cm-activeCase": {
    backgroundColor: "var(--color-code-active)",
    boxShadow: "inset 3px 0 0 var(--color-code-keyword)",
  },
  "@media (forced-colors: active)": {
    ".cm-activeCase": {
      outline: "2px solid Highlight",
      outlineOffset: "-2px",
    },
  },
  ".cm-lintRange-error": {
    backgroundImage: "none",
    paddingBottom: "0",
    textDecoration: "underline wavy var(--color-error)",
    textUnderlineOffset: "4px",
  },
  ".cm-lintRange-active": { backgroundColor: "transparent" },
  ".cm-lintPoint-error::after": {
    borderBottomColor: "var(--color-error)",
  },
  ".cm-tooltip": {
    maxWidth: "min(20rem, calc(100vw - 1.5rem))",
    border: "1px solid var(--color-tooltip-border)",
    borderRadius: "0.625rem",
    backgroundColor: "var(--color-tooltip)",
    color: "var(--color-tooltip-ink)",
    boxShadow: "0 6px 20px rgb(0 0 0 / 0.2)",
  },
  ".cm-note": {
    padding: "0.5rem 0.75rem",
    fontFamily: "var(--font-sans)",
    fontSize: "0.875rem",
    lineHeight: "1.4",
    whiteSpace: "pre-wrap",
  },
});
