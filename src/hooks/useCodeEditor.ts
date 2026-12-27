import type { Diagnostic } from "@compiler";
import { setDiagnostics } from "@codemirror/lint";
import { EditorView } from "@codemirror/view";
import { type RefCallback, useCallback, useEffect, useState } from "react";
import { useEventListener } from "usehooks-ts";
import { useActiveCase } from "@/hooks/useActiveCase";
import type { Compiler } from "@/interfaces";
import { useProgramStore } from "@/stores";
import { describeProblem } from "@/utils";
import {
  closeNotes,
  createEditorExtensions,
  setActiveCase,
  setTokenizer,
} from "@/utils/editor";

interface UseCodeEditorProps {
  readonly compiler: Compiler | null;
  readonly checkedSource: string;
  readonly diagnostics: readonly Diagnostic[];
  readonly fontSize: number;
}

interface UseCodeEditor {
  readonly containerRef: RefCallback<HTMLDivElement>;
  /** `null` until the editor is on the page. */
  readonly view: EditorView | null;
}

export const useCodeEditor = ({
  compiler,
  checkedSource,
  diagnostics,
  fontSize,
}: UseCodeEditorProps): UseCodeEditor => {
  const [view, setView] = useState<EditorView | null>(null);
  const source = useProgramStore((state) => state.source);
  const activeCase = useActiveCase();

  const containerRef = useCallback((parent: HTMLDivElement) => {
    const { source: doc, setSource } = useProgramStore.getState();
    const newView = new EditorView({
      parent,
      doc,
      extensions: createEditorExtensions({ onChange: setSource }),
    });
    setView(newView);

    return () => {
      newView.destroy();
      setView(null);
    };
  }, []);

  useEffect(() => {
    // The newest code, because this one can be behind someone typing fast.
    const newest = useProgramStore.getState().source;

    // An example was opened. One change, so undo brings the old code back.
    if (view !== null && view.state.doc.toString() !== newest) {
      view.dispatch({
        changes: { from: 0, to: view.state.doc.length, insert: newest },
        selection: { anchor: 0 },
        scrollIntoView: true,
      });
    }
  }, [view, source]);

  useEffect(() => {
    if (compiler !== null) {
      view?.dispatch({ effects: setTokenizer.of(compiler.tokenize) });
    }
  }, [view, compiler]);

  useEffect(() => {
    // Positions only fit the text that was checked. Newer text gets its own.
    if (view?.state.doc.toString() !== checkedSource) {
      return;
    }

    view.dispatch(
      setDiagnostics(
        view.state,
        diagnostics.map(({ problem, span }) => ({
          from: span.start,
          to: span.end,
          severity: "error",
          message: describeProblem(problem),
        })),
      ),
    );
  }, [view, checkedSource, diagnostics]);

  useEffect(() => {
    if (view === null) {
      return;
    }

    // Following the run would pull the code away from someone editing it.
    const shouldFollow = activeCase !== null && !view.hasFocus;

    view.dispatch({
      effects: [
        setActiveCase.of(activeCase),
        ...(shouldFollow
          ? [EditorView.scrollIntoView(activeCase.start, { yMargin: 40 })]
          : []),
      ],
    });
  }, [view, activeCase]);

  useEffect(() => {
    view?.requestMeasure();
  }, [view, fontSize]);

  // On the window, so it also closes a tooltip opened by hovering.
  useEventListener("keydown", ({ key }) => {
    if (key === "Escape" && view !== null) {
      closeNotes(view);
    }
  });

  return { containerRef, view };
};
