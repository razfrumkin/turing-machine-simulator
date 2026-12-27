import { insertNewlineAndIndent } from "@codemirror/commands";
import { EditorView } from "@codemirror/view";
import { expect, test } from "vitest";
import { createEditorExtensions } from "@/utils/editor";

/** Presses Enter at the `|`. */
const pressEnter = (code: string): string => {
  const view = new EditorView({
    doc: code.replace("|", ""),
    selection: { anchor: code.indexOf("|") },
    extensions: createEditorExtensions({ onChange: () => undefined }),
  });
  insertNewlineAndIndent(view);
  const { state } = view;
  const { head } = state.selection.main;
  view.destroy();

  return `${state.sliceDoc(0, head)}|${state.sliceDoc(head)}`;
};

test("Enter between braces opens an indented block", () => {
  expect(pressEnter("state a {|}")).toBe("state a {\n    |\n}");
});

test("Enter after an opening brace indents", () => {
  expect(pressEnter("state a {|\n}")).toBe("state a {\n    |\n}");
});

test("Enter keeps the indentation of a case", () => {
  expect(pressEnter("    'a' / 'b', R -> self|")).toBe(
    "    'a' / 'b', R -> self\n    |",
  );
});
