/** Text being typed on the tape, before it's put there. */
export interface TapeEdit {
  readonly text: string;
  /** Where on the tape the text begins. */
  readonly origin: number;
  /** The selected symbols, or the cursor when both are the same. */
  readonly start: number;
  readonly end: number;
}
