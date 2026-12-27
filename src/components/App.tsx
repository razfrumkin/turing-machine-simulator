import { MotionConfig } from "motion/react";
import type { FC } from "react";
import { useMediaQuery } from "usehooks-ts";
import { AppHeader } from "@/components/header";
import { MachinePanel, RunControls } from "@/components/tape";
import { Workspace } from "@/components/workspace";
import { DESKTOP_QUERY } from "@/constants";
import { CompilerStatusType } from "@/enums";
import { useCompilerStatus, useLoadProgram, useRunTimer } from "@/hooks";

interface AppProps {}

export const App: FC<AppProps> = () => {
  const status = useCompilerStatus();
  const compiler =
    status.type === CompilerStatusType.Ready ? status.compiler : null;
  useLoadProgram({ compiler });
  useRunTimer();
  const isDesktop = useMediaQuery(DESKTOP_QUERY);

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex h-dvh flex-col short:grid short:grid-cols-2 short:grid-rows-[auto_auto_minmax(0,1fr)_auto] short:bg-machine short:pr-[env(safe-area-inset-right)] short:pl-[env(safe-area-inset-left)]">
        <AppHeader compiler={compiler} />
        <main className="contents">
          <MachinePanel />
          {!isDesktop && (
            <div className="@container order-last shrink-0 bg-machine px-3 pt-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] text-machine-ink short:col-start-1 short:row-start-4">
              <RunControls />
            </div>
          )}
          {status.type === CompilerStatusType.Failed && (
            <p
              role="alert"
              className="p-4 short:col-start-1 short:row-start-3 short:text-machine-ink desk:px-6"
            >
              The compiler couldn’t load. Refresh to try again.
            </p>
          )}
          <Workspace compiler={compiler} />
        </main>
      </div>
    </MotionConfig>
  );
};
