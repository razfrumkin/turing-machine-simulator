import type { CSSProperties, FC } from "react";
import { CodeToolbar } from "@/components/editor/CodeToolbar";
import { useCodeEditor, useDiagnostics } from "@/hooks";
import type { Compiler } from "@/interfaces";
import { useProgramStore, useSettingsStore } from "@/stores";
import { formatCount } from "@/utils";
import { showProblem } from "@/utils/editor";

interface CodePanelProps {
  /** `null` while it loads. Writing code works without it. */
  readonly compiler: Compiler | null;
}

export const CodePanel: FC<CodePanelProps> = ({ compiler }) => {
  const fontSize = useSettingsStore((state) => state.fontSize);
  const setFontSize = useSettingsStore((state) => state.setFontSize);
  const { checkedSource, diagnostics } = useDiagnostics({ compiler });
  const { containerRef, view } = useCodeEditor({
    compiler,
    checkedSource,
    diagnostics,
    fontSize,
  });
  const compileProgram = useProgramStore((state) => state.compileProgram);
  const isCompiled = useProgramStore(
    ({ source, compiledSource }) => source === compiledSource,
  );

  const describe = (): string => {
    if (compiler === null) {
      return "";
    }

    // Compiled code has no errors, even if the last check is behind.
    if (isCompiled) {
      return "Compiled";
    }

    if (diagnostics.length > 0) {
      return formatCount(diagnostics.length, "error");
    }

    return "Changed since last compile";
  };

  const handleCompile = (): void => {
    const [first] = compiler === null ? [] : compileProgram(compiler);

    if (first !== undefined && view !== null) {
      showProblem(view, first);
    }
  };

  const style: CSSProperties & Record<"--editor-font-size", string> = {
    "--editor-font-size": `${String(fontSize / 16)}rem`,
  };

  return (
    <section
      aria-label="Code"
      className="flex min-h-0 flex-1 flex-col bg-sheet"
    >
      <CodeToolbar
        message={describe()}
        canCompile={compiler !== null}
        isCompiled={isCompiled}
        fontSize={fontSize}
        onFontSizeChange={setFontSize}
        onCompile={handleCompile}
      />
      <div
        ref={containerRef}
        translate="no"
        className="min-h-0 flex-1"
        style={style}
      />
    </section>
  );
};
