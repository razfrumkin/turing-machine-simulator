import type { Diagnostic } from "@compiler";
import type { Compiler } from "@/interfaces/Compiler";

export interface ProgramStore {
  readonly source: string;
  /** What the machine on the tape was made from. `null` before the first. */
  readonly compiledSource: string | null;
  readonly setSource: (source: string) => void;
  /** Loads the machine, or returns what's wrong and keeps the old machine. */
  readonly compileProgram: (compiler: Compiler) => readonly Diagnostic[];
}
