export const ThemeType = {
  System: "system",
  Light: "light",
  Dark: "dark",
} as const;

export type ThemeType = (typeof ThemeType)[keyof typeof ThemeType];
