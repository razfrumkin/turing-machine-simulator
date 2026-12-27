import type { SyntaxKind } from "@compiler";
import { Check, Copy } from "lucide-react";
import type { FC, ReactNode } from "react";
import { IconButton } from "@/components/shared";
import { CopyStatusType } from "@/enums";
import { useCopy } from "@/hooks";
import type { Compiler } from "@/interfaces";

interface CodeSampleProps {
  readonly name: string;
  readonly source: string;
  /** `null` while it loads. The sample has no colors until then. */
  readonly compiler: Compiler | null;
}

const COLORS: Readonly<Record<SyntaxKind["type"], string>> = {
  comment: "text-soft",
  keyword: "font-semibold text-code-keyword",
  character: "text-code-character",
  constant: "text-code-constant",
};

const MESSAGES: Readonly<Record<CopyStatusType, string>> = {
  [CopyStatusType.Idle]: "",
  [CopyStatusType.Copied]: "Copied",
  [CopyStatusType.Failed]: "Couldn’t copy. Select the code instead",
};

const colorCode = (source: string, compiler: Compiler): ReactNode[] => {
  const pieces: ReactNode[] = [];
  let end = 0;

  for (const { kind, span } of compiler.tokenize(source).tokens) {
    pieces.push(
      source.slice(end, span.start),
      <span key={span.start} className={COLORS[kind.type]}>
        {source.slice(span.start, span.end)}
      </span>,
    );
    end = span.end;
  }

  return [...pieces, source.slice(end)];
};

export const CodeSample: FC<CodeSampleProps> = ({ name, source, compiler }) => {
  const { status, copy } = useCopy();

  return (
    <figure className="rounded-control bg-ground">
      <figcaption className="flex items-center gap-2 pl-3.5 text-sm text-soft">
        <span className="flex-1">{name}</span>
        <span role="status">{MESSAGES[status]}</span>
        <IconButton
          label={`Copy ${name}`}
          className="grid size-11 place-items-center rounded-control text-ink hover:bg-rule"
          onClick={() => {
            copy(source);
          }}
        >
          {status === CopyStatusType.Copied ? (
            <Check aria-hidden="true" size={18} />
          ) : (
            <Copy aria-hidden="true" size={18} />
          )}
        </IconButton>
      </figcaption>
      <pre
        translate="no"
        className="px-3.5 pb-3 font-mono text-sm leading-relaxed wrap-anywhere whitespace-pre-wrap"
      >
        <code>{compiler === null ? source : colorCode(source, compiler)}</code>
      </pre>
    </figure>
  );
};
