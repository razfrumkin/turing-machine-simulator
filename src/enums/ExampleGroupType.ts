/** The headings in the examples menu, in order. */
export const ExampleGroupType = {
  Numbers: "Numbers",
  Text: "Text",
  Classics: "Classics",
} as const;

export type ExampleGroupType =
  (typeof ExampleGroupType)[keyof typeof ExampleGroupType];
