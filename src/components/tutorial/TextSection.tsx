import type { FC, ReactNode } from "react";

interface TextSectionProps {
  readonly title: string;
  readonly children: ReactNode;
}

export const TextSection: FC<TextSectionProps> = ({ title, children }) => (
  <section className="flex max-w-[62ch] flex-col gap-2.5">
    <h2 className="text-xl leading-tight font-semibold tracking-tight text-balance">
      {title}
    </h2>
    {children}
  </section>
);
