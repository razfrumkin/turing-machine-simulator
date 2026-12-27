import { MotionConfig } from "motion/react";
import type { FC } from "react";
import { MachineStatus, RunControls, Tape, TapeInput } from "@/components/tape";
import { Workspace } from "@/components/workspace";
import { CompilerStatusType } from "@/enums";
import { useCompilerStatus, useLoadProgram, useRunTimer } from "@/hooks";

interface AppProps {}

export const App: FC<AppProps> = () => {
  const status = useCompilerStatus();
  const compiler =
    status.type === CompilerStatusType.Ready ? status.compiler : null;
  useLoadProgram({ compiler });
  useRunTimer();

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex h-dvh flex-col">
        <header className="shrink-0 bg-machine px-4 pt-[env(safe-area-inset-top)] text-machine-ink desk:px-6">
          <h1 className="flex h-14 items-center pt-1 font-type font-bold desk:h-16 desk:text-2xl">
            Turing machine
          </h1>
        </header>
        <main className="contents">
          <section
            aria-label="Machine"
            className="shrink-0 bg-machine text-machine-ink"
          >
            <Tape />
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 px-4 py-2.5 desk:grid-cols-[minmax(12.5rem,1fr)_auto_minmax(16.25rem,1.1fr)] desk:px-6 desk:pt-3.5 desk:pb-0">
              <MachineStatus />
              <TapeInput />
            </div>
          </section>
          <div className="order-last shrink-0 bg-machine px-3 pt-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] text-machine-ink desk:order-none desk:px-6 desk:pt-3.5 desk:pb-4.5">
            <RunControls />
          </div>
          {status.type === CompilerStatusType.Failed && (
            <p role="alert" className="p-4 desk:px-6">
              The compiler couldn’t load. Refresh to try again.
            </p>
          )}
          <Workspace compiler={compiler} />
        </main>
      </div>
    </MotionConfig>
  );
};
