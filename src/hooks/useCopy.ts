import { useState } from "react";
import { useCopyToClipboard, useTimeout } from "usehooks-ts";
import { COPY_MESSAGE_TIME } from "@/constants";
import { CopyStatusType } from "@/enums";

interface UseCopy {
  /** Goes back to idle by itself after a moment. */
  readonly status: CopyStatusType;
  readonly copy: (text: string) => void;
}

export const useCopy = (): UseCopy => {
  const [, copyToClipboard] = useCopyToClipboard();
  const [status, setStatus] = useState<CopyStatusType>(CopyStatusType.Idle);

  useTimeout(
    () => {
      setStatus(CopyStatusType.Idle);
    },
    status === CopyStatusType.Idle ? null : COPY_MESSAGE_TIME,
  );

  const copy = (text: string): void => {
    void copyToClipboard(text).then((hasCopied) => {
      setStatus(hasCopied ? CopyStatusType.Copied : CopyStatusType.Failed);
    });
  };

  return { status, copy };
};
