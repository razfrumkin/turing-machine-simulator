import type { FC } from "react";
import { CompilerStatusMessage } from "@/components/shared";
import { useCompilerStatus } from "@/hooks";

interface AppProps {}

export const App: FC<AppProps> = () => {
  const compiler = useCompilerStatus();

  return (
    <main className="mx-auto flex min-h-dvh max-w-2xl flex-col justify-center gap-2 p-6">
      <h1 className="text-2xl font-semibold text-balance">
        Turing Machine Simulator
      </h1>
      <CompilerStatusMessage compiler={compiler} />
    </main>
  );
};
