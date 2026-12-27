import { useLayoutEffect } from "react";
import { useMediaQuery } from "usehooks-ts";
import { ThemeType } from "@/enums";
import { useSettingsStore } from "@/stores";

interface UseTheme {
  readonly isDark: boolean;
  readonly toggleTheme: () => void;
}

/** Follows the system until the user picks the other theme. */
export const useTheme = (): UseTheme => {
  const theme = useSettingsStore((state) => state.theme);
  const setTheme = useSettingsStore((state) => state.setTheme);
  const isSystemDark = useMediaQuery("(prefers-color-scheme: dark)");
  const isDark =
    theme === ThemeType.System ? isSystemDark : theme === ThemeType.Dark;

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const toggleTheme = (): void => {
    if (isDark === isSystemDark) {
      setTheme(isDark ? ThemeType.Light : ThemeType.Dark);
    } else {
      setTheme(ThemeType.System);
    }
  };

  return { isDark, toggleTheme };
};
