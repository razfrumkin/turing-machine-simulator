import { StateEffect } from "@codemirror/state";
import type { Compiler } from "@/interfaces";

export const setTokenizer = StateEffect.define<Compiler["tokenize"]>();
