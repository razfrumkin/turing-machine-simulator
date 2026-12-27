import { useEffect, useState } from "react";
import { CompilerStatusType } from "@/enums";
import type { CompilerStatus } from "@/types";
import { loadCompiler } from "@/utils";

type UseCompilerStatus = CompilerStatus;

export const useCompilerStatus = (): UseCompilerStatus => {
  const [status, setStatus] = useState<CompilerStatus>({
    type: CompilerStatusType.Loading,
  });

  useEffect(() => {
    let isActive = true;

    loadCompiler().then(
      (compiler) => {
        if (isActive) {
          setStatus({ type: CompilerStatusType.Ready, compiler });
        }
      },
      (error: unknown) => {
        console.error("The compiler failed to load", error);
        if (isActive) {
          setStatus({ type: CompilerStatusType.Failed });
        }
      },
    );

    return () => {
      isActive = false;
    };
  }, []);

  return status;
};
