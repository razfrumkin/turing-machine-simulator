import type { ThemeType } from "@/enums";

export interface SettingsStore {
  readonly fontSize: number;
  readonly theme: ThemeType;
  readonly setFontSize: (fontSize: number) => void;
  readonly setTheme: (theme: ThemeType) => void;
}
