import { type FC, useState } from "react";
import { Tooltip } from "@/components/shared";
import { useIsCutOff, useTooltip } from "@/hooks";

interface StateNameProps {
  readonly name: string;
}

/** Shows the whole name in a tooltip when there isn't enough room for it. */
export const StateName: FC<StateNameProps> = ({ name }) => {
  const [element, setElement] = useState<HTMLElement | null>(null);
  const [isFocused, setIsFocused] = useState(false);
  const isCutOff = useIsCutOff({ element, text: name });
  const { anchor, open, anchorProps } = useTooltip({ opensOnClick: true });
  const { ref, onFocus, onBlur, onPointerEnter, onPointerLeave } = anchorProps;

  const attach = (newElement: HTMLElement | null): void => {
    ref(newElement);
    setElement(newElement);
  };

  return (
    <>
      {/* Stays in place when the name changes, so it knows when the mouse left. */}
      <span
        className="flex min-w-0 flex-1 items-baseline"
        onPointerEnter={onPointerEnter}
        onPointerLeave={onPointerLeave}
      >
        {/* Stays a button while focused, or a short name would lose the focus. */}
        {isCutOff || isFocused ? (
          <button
            ref={attach}
            type="button"
            translate="no"
            // The extra height is for fingers. It doesn't move anything.
            className="-my-2.5 min-w-0 truncate rounded pt-3 pb-2.5 text-left font-type text-xl leading-tight font-bold"
            onClick={open}
            onFocus={(event) => {
              setIsFocused(true);
              onFocus(event);
            }}
            onBlur={() => {
              setIsFocused(false);
              onBlur();
            }}
          >
            {name}
          </button>
        ) : (
          <span
            ref={attach}
            translate="no"
            className="min-w-0 truncate pt-0.5 font-type text-xl leading-tight font-bold"
          >
            {name}
          </span>
        )}
      </span>
      {anchor !== null && isCutOff && (
        <Tooltip
          anchor={anchor}
          text={name}
          isName
          onPointerEnter={onPointerEnter}
          onPointerLeave={onPointerLeave}
        />
      )}
    </>
  );
};
