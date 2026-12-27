export interface TooltipStore {
  /** At most one tooltip is open. */
  readonly openId: string | null;
  readonly open: (id: string) => void;
  /** Does nothing if another tooltip has opened since. */
  readonly close: (id: string) => void;
}
