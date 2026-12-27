# Turing Machine Simulator

Write a Turing machine in a small language, compile it, and watch it run on a paper tape. It runs entirely in the browser, on desktops and phones.

**[Open the simulator](https://razfrumkin.github.io/turing-machine-simulator/)**

![The simulator, with the tape on top, the code on the left and the console on the right](https://raw.githubusercontent.com/razfrumkin/turing-machine-simulator/main/screenshots/website.jpeg)

## Features

- Run, pause, step forward, step back and reset, at four speeds
- A code editor with syntax colors and errors underlined as you type
- The case that runs next is highlighted in the code
- A console that logs every step
- Twelve example programs, from adding one to a busy beaver, a guide to the language, and an introduction to Turing machines
- Light and dark themes
- Type straight onto the tape, like on a typewriter
- Your program, tape input and settings are saved in the browser
- Works with a keyboard and is built for screen readers, aiming for WCAG 2.2 AA

## The language

This machine adds one to a binary number:

```
# A comment, which can span lines #
define blank ' '

initial state right {
    '1' / '1', R -> self
    '0' / '0', R -> self
    blank / blank, L -> carry
}

state carry {
    '1' / '0', L -> self
    '0' / '1', L -> done
    blank / '1', L -> done
}

state done {
}
```

Each line in a state is a case:

```
<read> / <write>, <L or R> -> <next state>
```

When the machine reads the first symbol, it writes the second, moves left or right, and enters the next state. It halts when the current state has no case for the symbol under the head.

- Exactly one state is `initial`. The machine starts there, on the first symbol of the input.
- `self` means the current state.
- `define` names a symbol. It can only be used outside states.
- A symbol is one character in single quotes. Most emoji work, but combined ones, such as flags, don't. There are no escape sequences.
- An empty cell is a space.
- Names start with a letter or `_`, followed by letters, digits or `_`. States and constants can't share a name.
- States and constants can be used before they are defined. Spaces and line breaks between words don't matter.

There are more programs in [`examples`](examples).

## Run it on your computer

You need:

- [Node.js](https://nodejs.org/), the version in [`.nvmrc`](.nvmrc). With nvm, run `nvm use`.
- [Rust](https://rustup.rs/) with the WebAssembly target: `rustup target add wasm32-unknown-unknown`
- wasm-pack: `cargo install wasm-pack --version 0.12.1 --locked`

Then:

```bash
git clone https://github.com/razfrumkin/turing-machine-simulator.git
cd turing-machine-simulator
npm ci
npm run dev
```

| Command           | What it does                                                    |
| ----------------- | --------------------------------------------------------------- |
| `npm run dev`     | Builds the compiler and starts a development server             |
| `npm run check`   | Checks types, lint, formatting and tests, in TypeScript and Rust |
| `npm run build`   | Builds the site into `dist`                                     |
| `npm run preview` | Serves the built site                                           |

After changing the Rust code, run `npm run build:wasm`.

## How it's built

- [`compiler`](compiler) is written in Rust and runs in the browser as WebAssembly. It turns the source code into a machine or a list of errors, and supplies the editor's syntax colors.
- [`src/utils/machine`](src/utils/machine) is the step engine, in plain TypeScript.
- The rest of [`src`](src) is the interface, in React and Tailwind CSS.

[`SPEC.md`](SPEC.md) describes how everything should behave.
