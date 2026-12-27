# Turing Machine Simulator

React + strict TypeScript + Vite + Vitest + Tailwind CSS, with a Rust compiler running as WebAssembly. Frontend only.

- `SPEC.md` defines what to build. If code and spec disagree, ask; don't silently pick one.
- Before writing, changing or reviewing code, load the `code-conventions` skill.

## Always

- `compiler/` (Rust) and `src/utils/machine` (TypeScript) are pure: no React, DOM, timers or I/O.
- The Wasm output is generated. Never edit or commit it.
- No `any`, no `!` assertions, no `@ts-ignore`, no disabled lint rules. Fix the type instead.
- Fix the cause of a failing check. Never loosen a config or weaken a test to make it pass.
- Every layout works on a phone and with a keyboard.
- Prefer `radash` for general helpers and `usehooks-ts` for common hooks over writing our own. Both are approved. Install `radash` when it's first needed. Ask before adding any other dependency.
- Every version is exact: no `^` or `~` in `package.json`, `=` in `Cargo.toml`. Commit both lockfiles, install with `npm ci`, and update versions only when the user asks.

## Done means

`npm run check` passes (types, lint, formatting and tests, for both TypeScript and Rust), and UI changes were looked at in a browser at phone and desktop widths.

## Working together

- One step per request. Stop after each so the user can review, and commit or push only when they say so.
- The user is also doing this to learn Claude Code, so briefly explain workflow choices.
- `private/` is the user's own folder and isn't in git, so it can't be recovered. Never change or delete it.
- Keep `examples/` and the git history.

## Publishing

- Everything that reaches `main` on GitHub, by a push or a merged pull request, is checked and then published to https://razfrumkin.github.io/turing-machine-simulator/ by GitHub Actions.
- Ask whether to use a branch or work on `main` if the user hasn't said.
- The site has `noindex` on purpose: the user doesn't want it in search results.

## Tools

- UI work: always load the installed design skills that fit before designing or building. `emil-design-eng` is the main one, `mobile-native` for the phone layout, `ui-research` before the mockup, `gestures` for dragging, `break-ui` and `fix-layout-shift` to check the result, `web-design-guidelines` for accessibility and the final review.
- Playwright MCP: check UI changes in a real browser.
- Accessibility: after a UI change, load `node_modules/axe-core/axe.min.js` into the page with Playwright and run it with the WCAG 2.2 AA tags, in both themes, at desktop and phone widths, on every tab. Also try the change with only the keyboard. Automated checks miss a lot.
- Needs Node 22.22 or later, Rust with the `wasm32-unknown-unknown` target, and `wasm-pack`; the user's default is Node 24 through nvm.
- This folder's name starts with an invisible control character (0x15), so typed absolute paths fail. Use relative paths, and never chain commands after a `cd` that might fail.
