import { useEffect, useState } from "react";

interface UseIsCutOffProps {
  readonly element: HTMLElement | null;
  /** Measured again when it changes, even if the element's size doesn't. */
  readonly text: string;
}

/** Whether the element is too narrow for its text. */
export const useIsCutOff = ({ element, text }: UseIsCutOffProps): boolean => {
  const [isCutOff, setIsCutOff] = useState(false);

  useEffect(() => {
    if (element === null) {
      return;
    }

    // Also runs once at the start.
    const observer = new ResizeObserver(() => {
      setIsCutOff(element.scrollWidth > element.clientWidth);
    });
    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [element, text]);

  return isCutOff;
};
