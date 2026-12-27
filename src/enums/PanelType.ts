export const PanelType = {
  Code: "code",
  Console: "console",
  Guide: "guide",
  About: "about",
} as const;

export type PanelType = (typeof PanelType)[keyof typeof PanelType];
