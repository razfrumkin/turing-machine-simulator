import { Check, ChevronDown } from "lucide-react";
import { type FC, type KeyboardEvent, useId, useRef, useState } from "react";
import { useEventListener } from "usehooks-ts";
import { ConfirmDialog } from "@/components/shared";
import { EXAMPLES } from "@/constants";
import { ExampleGroupType } from "@/enums";
import type { Compiler, Example } from "@/interfaces";
import { useProgramStore } from "@/stores";

interface ExampleMenuProps {
  /** `null` while it loads. An example can't be opened before that. */
  readonly compiler: Compiler | null;
}

export const ExampleMenu: FC<ExampleMenuProps> = ({ compiler }) => {
  const source = useProgramStore((state) => state.source);
  const loadExample = useProgramStore((state) => state.loadExample);
  const [isOpen, setIsOpen] = useState(false);
  const [pending, setPending] = useState<Example | null>(null);
  const listId = useId();
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const current = EXAMPLES.find((example) => example.source === source);
  const hasOwnCode = current === undefined && source.trim() !== "";
  const label = current?.name ?? "My program";

  const closeFromOutside = ({ target }: Event): void => {
    if (target instanceof Node && !menuRef.current?.contains(target)) {
      setIsOpen(false);
    }
  };
  useEventListener("pointerdown", closeFromOutside);
  useEventListener("focusin", closeFromOutside);
  useEventListener("keydown", ({ key }) => {
    if (key === "Escape" && isOpen) {
      setIsOpen(false);
      buttonRef.current?.focus();
    }
  });

  const open = (example: Example): void => {
    if (compiler !== null) {
      loadExample(example, compiler);
    }

    setPending(null);
  };

  const choose = (example: Example): void => {
    setIsOpen(false);
    // Before a dialog opens, so that closing it comes back here.
    buttonRef.current?.focus();

    if (hasOwnCode) {
      setPending(example);
    } else {
      open(example);
    }
  };

  const handleListKeyDown = (event: KeyboardEvent): void => {
    const change = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    const items = Array.from(listRef.current?.querySelectorAll("button") ?? []);

    if (change !== undefined && items.length > 0) {
      event.preventDefault();
      const index = items.findIndex((item) => item === document.activeElement);
      items.at((index + change) % items.length)?.focus();
    }
  };

  return (
    <div ref={menuRef} className={`relative ${isOpen ? "z-20" : ""}`}>
      {isOpen && (
        // A button, so that a tap closes the menu on every phone and never
        // reaches the page behind it. The keyboard has Escape for this.
        <button
          type="button"
          aria-hidden="true"
          tabIndex={-1}
          className="scrim fixed inset-0 -z-1 cursor-default transition-opacity duration-150 ease-out motion-reduce:transition-none starting:opacity-0"
          onClick={() => {
            setIsOpen(false);
            buttonRef.current?.focus();
          }}
        />
      )}
      <button
        ref={buttonRef}
        type="button"
        aria-label={`Example program: ${label}`}
        aria-expanded={isOpen}
        aria-controls={isOpen ? listId : undefined}
        aria-disabled={compiler === null}
        className="flex h-11 items-center gap-2 rounded-control pr-3 pl-4 text-[0.9375rem] font-medium outline-machine-ink transition-[background-color] duration-120 hover:bg-key active:bg-key aria-disabled:bg-transparent aria-disabled:text-key-off-ink aria-expanded:bg-key"
        onClick={() => {
          setIsOpen(compiler !== null && !isOpen);
        }}
        onKeyDown={isOpen ? handleListKeyDown : undefined}
      >
        {label}
        <ChevronDown
          aria-hidden="true"
          size={18}
          className={`transition-transform duration-150 ease-out motion-reduce:transition-none ${isOpen ? "rotate-180" : ""}`}
        />
      </button>
      {isOpen && (
        <div
          ref={listRef}
          id={listId}
          className="absolute top-[calc(100%+0.5rem)] right-0 z-10 max-h-[calc(100dvh-5rem)] w-56 overflow-y-auto overscroll-contain origin-top-right rounded-key bg-menu p-1.5 forced-colors:border transition-[opacity,scale] duration-150 ease-out motion-reduce:transition-none starting:scale-97 starting:opacity-0"
        >
          {Object.values(ExampleGroupType).map((group) => (
            <section key={group} className="not-first:mt-2">
              <h2
                id={`${listId}-${group}`}
                className="px-3 pt-1.5 pb-1 text-sm text-machine-soft"
              >
                {group}
              </h2>
              <ul aria-labelledby={`${listId}-${group}`}>
                {EXAMPLES.filter((example) => example.group === group).map(
                  (example) => (
                    <li key={example.name}>
                      <button
                        type="button"
                        aria-current={example === current}
                        className="flex h-11 w-full items-center justify-between rounded-control px-3 text-left outline-machine-ink -outline-offset-2 hover:bg-key"
                        onClick={() => {
                          choose(example);
                        }}
                        onKeyDown={handleListKeyDown}
                      >
                        {example.name}
                        {example === current && (
                          <Check aria-hidden="true" size={18} />
                        )}
                      </button>
                    </li>
                  ),
                )}
              </ul>
            </section>
          ))}
        </div>
      )}
      {pending !== null && (
        <ConfirmDialog
          title="Replace your code?"
          message={`Opening “${pending.name}” replaces your code and the tape. Undo brings the code back.`}
          confirmLabel="Replace my code"
          cancelLabel="Keep my code"
          onConfirm={() => {
            open(pending);
          }}
          onCancel={() => {
            setPending(null);
          }}
        />
      )}
    </div>
  );
};
