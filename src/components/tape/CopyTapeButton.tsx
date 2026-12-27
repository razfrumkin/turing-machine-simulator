import { Check, Copy } from "lucide-react";
import type { FC } from "react";
import { IconButton } from "@/components/shared";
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
      <IconButton
        label="Copy the tape"
        isDisabled={isEmpty}
        className="-mr-2 grid size-11 shrink-0 place-items-center justify-self-end desk:col-start-3 desk:row-start-1 rounded-control outline-machine-ink hover:bg-key active:bg-key aria-disabled:bg-transparent aria-disabled:text-key-off-ink"
        onClick={() => {
          copy(contents);
        }}
      >
        {status === CopyStatusType.Copied ? (
          <Check aria-hidden="true" size={18} />
        ) : (
          <Copy aria-hidden="true" size={18} />
        )}
      </IconButton>
      <p
        role="status"
        className={
          status === CopyStatusType.Failed
            ? "col-span-full text-sm text-error-on-machine"
            : "sr-only"
        }
      >
        {MESSAGES[status]}
      </p>
    </>
  );
};
