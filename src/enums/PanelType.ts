export const PanelType = {
  Code: "code",
  Console: "console",
} as const;

export type PanelType = (typeof PanelType)[keyof typeof PanelType];
