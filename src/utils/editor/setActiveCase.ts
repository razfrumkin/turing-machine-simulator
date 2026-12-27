import type { Span } from "@compiler";
import { StateEffect } from "@codemirror/state";

/** `null` when no case is about to run. */
export const setActiveCase = StateEffect.define<Span | null>();
