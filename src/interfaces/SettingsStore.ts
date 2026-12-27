import type { ThemeType } from "@/enums";

export interface SettingsStore {
  readonly fontSize: number;
  readonly theme: ThemeType;
  /** The width of the code on a desktop, in percent. */
  readonly split: number;
  readonly setFontSize: (fontSize: number) => void;
  readonly setTheme: (theme: ThemeType) => void;
  readonly setSplit: (split: number) => void;
}
