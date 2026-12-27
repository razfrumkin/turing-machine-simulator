import { create } from "zustand";
import { persist } from "zustand/middleware";
import { FONT_SIZE, PANEL_SPLIT, STORAGE_KEYS } from "@/constants";
import { ThemeType } from "@/enums";
import type { SettingsStore } from "@/interfaces";
import { createSavedState, readSaved } from "@/utils";

const isTheme = (value: unknown): value is ThemeType =>
  Object.values<unknown>(ThemeType).includes(value);

interface Range {
  readonly smallest: number;
  readonly largest: number;
}

const isWithin =
  ({ smallest, largest }: Range) =>
  (value: unknown): value is number =>
    typeof value === "number" && value >= smallest && value <= largest;

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      fontSize: FONT_SIZE.initial,
      theme: ThemeType.System,
      split: PANEL_SPLIT.initial,
      setFontSize: (fontSize) => {
        set({ fontSize });
      },
      setTheme: (theme) => {
        set({ theme });
      },
      setSplit: (split) => {
        set({ split });
      },
    }),
    {
      name: STORAGE_KEYS.settings,
      storage: createSavedState(),
      partialize: ({ fontSize, theme, split }) => ({ fontSize, theme, split }),
      merge: (saved, current) => ({
        ...current,
        fontSize: readSaved(
          saved,
          "fontSize",
          isWithin(FONT_SIZE),
          current.fontSize,
        ),
        theme: readSaved(saved, "theme", isTheme, current.theme),
        split: readSaved(saved, "split", isWithin(PANEL_SPLIT), current.split),
      }),
    },
  ),
);
