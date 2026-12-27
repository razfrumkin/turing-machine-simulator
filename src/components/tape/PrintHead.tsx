import { useAnimate, useReducedMotion } from "motion/react";
import { type FC, useEffect, useRef } from "react";

interface PrintHeadProps {
  readonly stepCount: number;
  readonly shouldStrike: boolean;
}

export const PrintHead: FC<PrintHeadProps> = ({ stepCount, shouldStrike }) => {
  const [hammer, animate] = useAnimate<HTMLDivElement>();
  const shouldReduceMotion = useReducedMotion();
  const lastStepCount = useRef(stepCount);

  useEffect(() => {
    // Only a step forward prints. Stepping back and resetting don't.
    const isStepForward = stepCount > lastStepCount.current;
    lastStepCount.current = stepCount;

    if (isStepForward && shouldStrike && !shouldReduceMotion) {
      animate(
        hammer.current,
        { scaleY: [1, 1.7, 1] },
        { duration: 0.14, ease: "easeOut" },
      );
    }
  }, [stepCount, shouldStrike, shouldReduceMotion, animate, hammer]);

  return (
    <div className="pointer-events-none absolute inset-y-0 left-1/2 w-[calc(var(--spacing-cell)*1.24)] -translate-x-1/2">
      <div
        ref={hammer}
        className="absolute inset-x-0 top-0 h-[27%] origin-top rounded-b-lg border-x-5 border-b-5 border-print bg-print-new"
      />
      <div className="absolute inset-x-0 bottom-0 h-[24%] rounded-t-lg bg-print" />
    </div>
  );
};
