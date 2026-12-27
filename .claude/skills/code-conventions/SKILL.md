---
name: code-conventions
description: Code conventions for this repo, covering TypeScript, React, Rust, Tailwind, naming, file structure, errors and tests. Use whenever writing, changing, refactoring or reviewing any code here, including small edits and new components.
---

# Code conventions

Anything a tool can enforce belongs in its config, not only here. If a rule keeps being broken, add a lint rule for it.

## Tooling

- `tsconfig`: `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitOverride`, `noFallthroughCasesInSwitch`, `noUnusedLocals`, `noUnusedParameters`, `verbatimModuleSyntax`, `erasableSyntaxOnly`.
- ESLint: typescript-eslint `strictTypeChecked` and `stylisticTypeChecked`, React Hooks and jsx-a11y rules. Warnings fail the check.
- Prettier: default settings, from an empty `.prettierrc`.
- Rust: `cargo fmt`, and `cargo clippy` with warnings as errors.

## Structure

- `src` is organized by kind: `components`, `stores`, `hooks`, `contexts`, `providers`, `constants`, `utils`, `types`, `interfaces`, plus `machine` for the step engine. Add `classes` only if a class is really needed. `components` is grouped by area: `editor`, `tape`, `console`, `tutorial`, `shared`.
- One util, hook, store, context, provider, constant, shared type or shared interface per file. A component's props interface stays in the component's file.
- Every folder has an `index.ts` that re-exports its files. Only `index.ts` uses relative paths (`export * from "./doStuff"`).
- Everywhere else, import through the `@/` alias for `src`, never `./` or `../`. From another folder, import the folder: `@/utils`. From the same folder, import the file: `@/utils/doStuff`, because going through its own `index.ts` creates a cycle.
- `machine` never imports from the React folders.
- Named exports only, except where a tool requires a default.
- Tests sit next to the code: `doStuff.ts`, `doStuff.test.ts`.

## Naming

- Files match what they export: `SomeComponent.tsx`, `useSomething.ts`, `doStuff.ts`. A constant's file is camelCase: `maxSpeed.ts` exports `MAX_SPEED`.
- Components and types are `PascalCase`, constants `UPPER_SNAKE_CASE`, everything else `camelCase`. Booleans read as questions: `isRunning`, `hasError`.

## TypeScript

- Only arrow functions. No `function` declarations or expressions.
- `interface` for object shapes, in `src/interfaces` when shared. `type` for unions and everything else, in `src/types` when shared.
- Model states as discriminated unions, so invalid combinations can't be written. Not a set of booleans.
- No enums; use string literal unions.
- Handle every case in a `switch`, and let the compiler catch missing ones.
- Data is `readonly`. Return new values instead of mutating inputs.
- Use `Map` for keys that come from the user. Plain objects break on names like `constructor`.
- Avoid `as`. Validate unknown data (storage, URLs) where it enters.
- Give exported functions explicit return types.

```ts
// Bad: allows running and paused at once
interface Run {
  isRunning: boolean;
  isPaused: boolean;
}

// Good
type Run =
  | { readonly status: "idle" }
  | { readonly status: "running" }
  | { readonly status: "paused" }
  | { readonly status: "halted" };
```

## Errors

- Expected failures, such as a compile error in the user's program, are returned as data. Throw only for bugs.
- Diagnostics carry a code and a position. Message text and styling belong to the UI.
- Never swallow an error silently.

## React

- Import what you need by name: `import type { FC } from "react"`. Never `React.FC` or any other `React.` prefix.
- Each component file has a `SomeComponentProps` interface and the component, with props destructured:

```tsx
interface SomeComponentProps {
  readonly field1: string;
  readonly field2: number;
}

export const SomeComponent: FC<SomeComponentProps> = ({ field1, field2 }) => {
  // ...
};
```

- Components render; logic lives in pure functions or hooks, tested separately.
- Derive values during render. Don't copy props or other state into state.
- Use an effect only to sync with something outside React, and always clean it up.
- Keep state as close as possible to where it's used. Shared state goes in a Zustand store; components select only the fields they need. Use a context only for what a store can't do, such as values scoped to one part of the tree.
- Use real elements: `button`, `label`, `dialog`. No click handlers on a `div`.

## Styling

- Tailwind CSS. Colors, spacing and timing come from the shared theme, not one-off values.
- Write phone styles first, then add wider layouts with breakpoints.
- Touch targets are at least 44px. Nothing may depend on hover alone.
- Animate with Motion, or plain CSS transitions for simple hover and press states. Icons come from `lucide-react`.
- Respect `prefers-reduced-motion`.

## Rust

- Expected failures are returned as data. No `unwrap`, `expect` or `panic!` outside tests.
- No `unsafe`.
- Keep the Wasm boundary thin: one small module converts types, the rest is plain Rust that `cargo test` can run.

## Comments

- Explain why, not what. If a comment explains what the code does, make the code clearer.
- No commented-out code. No TODO without a reason.

## Tests

- Name the behavior: `halts when no case matches`.
- Write a failing test before fixing a bug.
- Test `compiler` and `machine` thoroughly through their public functions. Test UI through what the user sees and does.
- No real timers or snapshots.
