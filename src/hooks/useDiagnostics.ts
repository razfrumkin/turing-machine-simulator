import type { Diagnostic } from "@compiler";
import { useMemo } from "react";
import { useDebounceValue } from "usehooks-ts";
import { CHECK_DELAY } from "@/constants";
import type { Compiler } from "@/interfaces";
import { useProgramStore } from "@/stores";

interface UseDiagnosticsProps {
  readonly compiler: Compiler | null;
}

interface UseDiagnostics {
  /** The code that was checked. It's behind while the user types. */
  readonly checkedSource: string;
  readonly diagnostics: readonly Diagnostic[];
}

export const useDiagnostics = ({
  compiler,
}: UseDiagnosticsProps): UseDiagnostics => {
  const source = useProgramStore((state) => state.source);
  const [checkedSource] = useDebounceValue(source, CHECK_DELAY);

  return useMemo(() => {
    const result = compiler?.compile(checkedSource);
    const diagnostics = result?.type === "failure" ? result.diagnostics : [];

    return { checkedSource, diagnostics };
  }, [compiler, checkedSource]);
};
