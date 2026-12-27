import type { FC } from "react";
import { ExampleMenu } from "@/components/header/ExampleMenu";
import { ThemeButton } from "@/components/header/ThemeButton";
import { WORKSPACE_ID } from "@/constants";
import type { Compiler } from "@/interfaces";

interface AppHeaderProps {
  readonly compiler: Compiler | null;
}

export const AppHeader: FC<AppHeaderProps> = ({ compiler }) => (
  <header className="shrink-0 bg-machine px-4 pt-[env(safe-area-inset-top)] text-machine-ink short:col-start-1 desk:px-6">
    <a
      href={`#${WORKSPACE_ID}`}
      className="fixed top-2 left-2 z-10 rounded-control bg-machine-ink px-4 py-3 font-medium text-print not-focus:sr-only"
    >
      Skip to the code
    </a>
    <div className="-mr-2 flex h-14 items-center gap-1 short:h-12 desk:h-16">
      <h1 className="min-w-0 flex-1 pt-1 font-type leading-tight font-bold desk:text-2xl">
        Turing machine
      </h1>
      <ExampleMenu compiler={compiler} />
      <ThemeButton />
    </div>
  </header>
);
