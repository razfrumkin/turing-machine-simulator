import type { FC } from "react";
import { CompilerStatusType } from "@/enums";
import type { CompilerStatus } from "@/types";

interface CompilerStatusMessageProps {
  readonly status: CompilerStatus;
}

export const CompilerStatusMessage: FC<CompilerStatusMessageProps> = ({
  status,
}) => {
  switch (status.type) {
    case CompilerStatusType.Loading:
      return <p role="status">Loading the compiler…</p>;
    case CompilerStatusType.Ready:
      return <p role="status">The compiler is ready.</p>;
    case CompilerStatusType.Failed:
      return (
        <p role="alert">The compiler couldn’t load. Refresh to try again.</p>
      );
  }
};
