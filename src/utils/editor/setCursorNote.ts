import { StateEffect } from "@codemirror/state";
import type { CodeNote } from "@/interfaces";

export const setCursorNote = StateEffect.define<CodeNote | null>();
