import type { Span } from "@compiler";
import { useMachineStore, useProgramStore } from "@/stores";
import { findCase } from "@/utils/machine";

/** Where the case that runs next is, unless the code has changed since. */
export const useActiveCase = (): Span | null => {
  const isUpToDate = useProgramStore(
    ({ source, compiledSource }) => source === compiledSource,
  );
  const span = useMachineStore(({ session }) =>
    session === null
      ? undefined
      : findCase(session.transitions, session.moment.configuration)?.span,
  );

  return isUpToDate ? (span ?? null) : null;
};
