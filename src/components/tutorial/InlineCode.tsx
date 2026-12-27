import type { FC, ReactNode } from "react";

interface InlineCodeProps {
  readonly children: ReactNode;
}

export const InlineCode: FC<InlineCodeProps> = ({ children }) => (
  <code
    translate="no"
    className="rounded bg-ground px-1 py-0.5 font-mono text-[0.9em] whitespace-pre"
  >
    {children}
  </code>
);
