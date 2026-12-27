# Turing Machine Simulator: rewrite spec

This file is the source of truth, not the old code.

## Goal

A browser app where you write a Turing machine in a small language, compile it, and watch it run on an animated tape. Frontend only, no backend.

Stack: React, strict TypeScript, Vite, Vitest, Tailwind CSS, Zustand, Motion, Lucide icons, CodeMirror, and Rust compiled to WebAssembly for the compiler.

## Language (keep, fully compatible)

Every `.tm` file that works today must keep working.

```
define blank ' '

# comment, can span lines #
initial state right {
    '1' / '1', R -> self
    blank / blank, L -> carry
}
```

- `define <name> '<char>'`: a named character. Top level only.
- `[initial] state <name> { <cases> }`: exactly one state is `initial`.
- Case: `<read> / <write>, <L|R> -> <target|self>`. Read and write are a character or a constant.
- Names: a letter or `_`, then letters, digits or `_`. States and constants share one namespace.
- Reserved words: `initial`, `state`, `define`, `self`, `L`, `R`.
- A symbol is exactly one Unicode code point, so most emoji work. Anything longer, such as a combined emoji, is an error in code and is rejected in the tape input.
- Whitespace is insignificant. No escape sequences. Blank is a space.
- States and constants can be used before they are declared.

### Compile errors

Each has a line, a column and a message:

- Lexical: illegal character, unclosed comment, unclosed or empty character, more than one code point in a character, `-` without `>`
- Syntax: missing or unexpected token
- Semantic: duplicate name, duplicate case in a state, unknown state, unknown constant, no initial state, more than one initial state

## Machine behavior (keep)

- One tape, infinite in both directions. The head starts on the first input character.
- A step reads, writes, moves, then changes state.
- The machine halts when the current state has no case for the current character.
- There is no accept/reject distinction.

## Features to keep

- Code editor: syntax highlighting, line numbers, zoom, auto-closing `{` and `#`, Tab to indent, hover on a constant to see its definition
- Compile button, with results in the console
- Tape: typing on it, animated head, copy contents
- Step, Run/Pause, Reset
- Console: timestamped log of each step, clear button
- Tutorial with copyable examples
- Resizable panels
- Themes: one light and dark pair for the whole app, following the system setting with a manual switch. Replaces the 5 old editor themes.

## Editing during a run

The compiled machine keeps running. A small notice says the code has changed since the last compile, and active case highlighting pauses until the next compile.

## Look

A typewriter with a paper tape, drawn flat and modern: no gradients or metal effects.

- The tape runs edge to edge under a fixed print head and slides when the machine moves.
- The tape is also the input. Click a cell or focus the tape and type: the head stays still and the paper moves. Enter or leaving the tape puts the text on it and goes back to the start, and Escape cancels. It can’t be changed during a run.
- A symbol that the last step changed is printed in the accent color.
- The machine is graphite in both themes. The accent is violet: `#b3a4ff` for the Run button, `#5a3fcf` for ink on the tape. Errors are always red.
- Fonts: Courier Prime for the tape, the current state and the app title, IBM Plex Mono for code, Geist for everything else, including titles in the guide and about. They come from Fontsource packages and are built into the site.
- Only Run is filled. Other buttons get a background on hover, and Compile is filled only when the code has changed.
- The page is blurred and darker behind an open popup, except tooltips, which explain the code under them.
- Tooltips are dark in both themes, with a thin border in the dark theme. They open on hover and keyboard focus, and Escape closes them.
- A state name that doesn’t fit ends in “…”. Hovering, tapping or focusing it shows the whole name, which follows the state during a run.
- Reset, Step back and Step are icon buttons with an accessible name and a tooltip. Run has an icon and a label.
- Desktop: machine on top, with the state and step count, the run controls and the copy button in one row under the tape, code on the left, console, guide and about in tabs on the right.

## About page

A short explanation of what a Turing machine is, its history and why it matters, for people new to the idea.

## Accessibility

Meets WCAG 2.2 level AA:

- Real HTML elements first, ARIA only where HTML has no equivalent. Icon buttons have an `aria-label`.
- Everything works by keyboard, with a visible focus ring and no focus traps. Tab indents in the editor, so Escape then Tab leaves it.
- Screen readers hear the tape contents, the symbol under the head, and when the machine halts or has errors. They don't hear every step of a fast run.
- Text contrast is at least 4.5:1, and 3:1 for icons and control borders. Nothing is shown by color alone.
- High contrast mode works. What a color or shadow shows, a border shows too.
- Reduced motion is respected, and the page works at 200% zoom.

## Phone layout (decided)

Phones are fully supported, not just a shrunken desktop. The tape and run controls stay visible; editor, console, tutorial and about share the remaining space, one at a time, with the run controls at the bottom. Resizable panels are desktop only. When a phone is held sideways, the machine is on the left and the panels are on the right.

## Old bugs to fix

Confirmed by running the old engine:

1. A missing final `}` compiles without an error.
2. Pausing, then pressing Step before the current step finishes, resumes the full run.
3. A state named `constructor` is rejected as "already in use".
4. One typo produces a cascade of errors; the UI hides this by showing only the first per state.
5. Characters such as emoji can't be used as symbols.

Found by reading the code, not yet reproduced in the browser:

6. Reset during a run leaves the tape input locked.
7. Compiling during a run doesn't stop the old machine, so both can update the same tape.
8. Leading spaces in the tape input are silently removed.
9. Halting logs nothing, so it isn't clear that the machine finished.

## Additions

In v1:

- A. Speed control (the old app is fixed at 1 second per step)
- B. Step back
- C. Show current state, step count and a clear "halted" status
- D. Highlight the active case in the editor while running
- E. Load the bundled examples from a menu, grouped by kind (today they exist only in the repo)
- F. Save one program in the browser: code, tape input and settings (today a refresh loses everything). Loading an example over unsaved changes asks first.
- G. Errors underlined in the editor shortly after typing stops. A tooltip shows the message on hover, tap or keyboard focus, and Escape closes it. Compile still loads the machine onto the tape and logs the result.

Later, not in v1: state diagram view, sharing a machine by link.

## Architecture

```
compiler/       Rust crate, compiled to WebAssembly: lexer, parser, diagnostics
src/
  components/   grouped by area: editor, tape, console, tutorial, shared
  stores/       Zustand stores: shared state
  utils/
    machine/    pure step engine: step(transitions, configuration) -> next configuration
  hooks/  contexts/  providers/  constants/  types/  interfaces/  enums/
```

- The compiler is Rust. It takes source text and returns a machine or a list of diagnostics. The step engine is TypeScript.
- The same Rust lexer supplies the editor's syntax colors, so there is only one lexer.
- The Wasm output is generated by npm scripts and never committed. Building the app needs Rust.
- Wasm loads asynchronously, so the UI handles the compiler still loading or failing to load.
- Source positions sent to the UI count UTF-16 units, as JavaScript and CodeMirror do, not Rust's UTF-8 bytes.
- Errors are plain data. The UI decides how to display them.
- Timing lives in one place in the UI layer, so pause, reset and recompile can't leave an old run going.
- Animation follows machine state and never controls it.

## Hosting

GitHub Pages. A GitHub Actions workflow builds the Rust and the app. The site is served from `/turing-machine-simulator/`, so asset paths can't assume the root. A `noindex` tag keeps it out of search results.

## Tests

The four old examples are the baseline. These results come from the old engine (outer blanks trimmed):

| Example | Input | Final tape | Final state |
|---|---|---|---|
| add-one | `1011` | `1100` | done |
| add-one | `111` | `1000` | done |
| copy-string | `111` | `111 111` | H |
| even-or-odd | `000` | `000$O$` | done |
| even-or-odd | `0000` | `0000$E$` | done |
| unary-addition | `00c000` | `xx 00000` | q5 |

Also: one test per compile error, and one per bug above.
