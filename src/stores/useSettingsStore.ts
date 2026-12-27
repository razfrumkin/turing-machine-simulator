import { create } from "zustand";
import { persist } from "zustand/middleware";
import { FONT_SIZE, STORAGE_KEYS } from "@/constants";
import { ThemeType } from "@/enums";
import type { SettingsStore } from "@/interfaces";
import { createSavedState, readSaved } from "@/utils";

const isTheme = (value: unknown): value is ThemeType =>
  Object.values<unknown>(ThemeType).includes(value);

const isFontSize = (value: unknown): value is number =>
  typeof value === "number" &&
  value >= FONT_SIZE.smallest &&
  value <= FONT_SIZE.largest;

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      fontSize: FONT_SIZE.initial,
      theme: ThemeType.System,
      setFontSize: (fontSize) => {
        set({ fontSize });
      },
      setTheme: (theme) => {
        set({ theme });
      },
    }),
    {
      name: STORAGE_KEYS.settings,
      storage: createSavedState(),
      partialize: ({ fontSize, theme }) => ({ fontSize, theme }),
      merge: (saved, current) => ({
        ...current,
        fontSize: readSaved(saved, "fontSize", isFontSize, current.fontSize),
        theme: readSaved(saved, "theme", isTheme, current.theme),
      }),
    },
  ),
);
