import { indentService } from "@codemirror/language";
import { countColumn } from "@codemirror/state";

/** Enter keeps the indentation, and adds one level after `{`. */
export const INDENT_BLOCKS = indentService.of(({ state, unit }, position) => {
  // Not `context.lineAt`, which is empty when Enter splits a pair of braces.
  const line = state.doc.lineAt(position);
  const before = line.text.slice(0, position - line.from);
  const spaces = line.text.slice(0, line.text.search(/\S|$/));
  const indentation = countColumn(spaces, state.tabSize);

  return before.trimEnd().endsWith("{") ? indentation + unit : indentation;
});
