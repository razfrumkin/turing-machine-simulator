export interface TapeCell {
  readonly symbol: string;
  readonly next: TapeCell | null;
}
