import { Check, Copy } from "lucide-react";
import type { FC } from "react";
import { CopyStatusType } from "@/enums";
import { useCopy } from "@/hooks";
import { useMachineStore } from "@/stores";
import { readTape } from "@/utils/machine";

interface CopyTapeButtonProps {}

const MESSAGES: Readonly<Record<CopyStatusType, string>> = {
  [CopyStatusType.Idle]: "",
  [CopyStatusType.Copied]: "Copied the tape",
  [CopyStatusType.Failed]: "Couldn’t copy the tape. The browser blocked it.",
};

export const CopyTapeButton: FC<CopyTapeButtonProps> = () => {
  const contents = useMachineStore(({ session }) =>
    session === null ? "" : readTape(session.moment.configuration.tape),
  );
  const { status, copy } = useCopy();
  const isEmpty = contents === "";

  return (
    <>
      <button
        type="button"
        aria-label="Copy the tape"
        title="Copy the tape"
        aria-disabled={isEmpty}
        className="grid size-11 shrink-0 place-items-center rounded-control bg-key outline-machine-ink hover:bg-key-hover aria-disabled:bg-key-off aria-disabled:text-key-off-ink"
        onClick={
          isEmpty
            ? undefined
            : () => {
                copy(contents);
              }
        }
      >
        {status === CopyStatusType.Copied ? (
          <Check aria-hidden="true" size={18} />
        ) : (
          <Copy aria-hidden="true" size={18} />
        )}
      </button>
      <p
        role="status"
        className={
          status === CopyStatusType.Failed
            ? "basis-full text-sm text-error-on-machine"
            : "sr-only"
        }
      >
        {MESSAGES[status]}
      </p>
    </>
  );
};
