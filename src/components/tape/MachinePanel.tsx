import { type FC, useId } from "react";
import { useMediaQuery } from "usehooks-ts";
import { CopyTapeButton } from "@/components/tape/CopyTapeButton";
import { MachineStatus } from "@/components/tape/MachineStatus";
import { RunControls } from "@/components/tape/RunControls";
import { Tape } from "@/components/tape/Tape";
import { DESKTOP_QUERY } from "@/constants";
import { useTapeEditor } from "@/hooks";

interface MachinePanelProps {}

export const MachinePanel: FC<MachinePanelProps> = () => {
  const editor = useTapeEditor();
  const { edit, refused, isLocked } = editor;
  const hintId = useId();
  const isDesktop = useMediaQuery(DESKTOP_QUERY);

  const describe = (): string => {
    if (isLocked) {
      return "";
    }

    return edit === null
      ? "Type on the tape to change it"
      : "Press Enter when you’re done";
  };

  return (
    <section
      aria-label="Machine"
      className="@container shrink-0 bg-machine text-machine-ink short:col-start-1"
    >
      <Tape editor={editor} hintId={hintId} />
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1.5 px-4 py-2.5 desk:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] desk:gap-x-3 desk:px-6 desk:py-3.5">
        <MachineStatus />
        {/* On a phone they're at the bottom, within reach of a thumb. */}
        {isDesktop && <RunControls />}
        <CopyTapeButton />
        <div className="order-last col-span-full min-h-5 text-sm text-balance text-machine-soft desk:order-none desk:col-span-1 desk:col-start-3 desk:row-start-1 desk:mr-12 desk:text-right">
          <p id={hintId}>{refused === null && describe()}</p>
          {refused !== null && (
            <p role="alert" className="text-error-on-machine">
              {refused} needs several cells, so it can’t go on the tape
            </p>
          )}
        </div>
      </div>
    </section>
  );
};
