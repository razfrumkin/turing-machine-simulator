import type { FC } from "react";
import { TextSection } from "@/components/tutorial/TextSection";

interface AboutPanelProps {}

export const AboutPanel: FC<AboutPanelProps> = () => (
  <div className="flex flex-col gap-7 px-4 pt-5 pb-8">
    <TextSection title="What is a Turing machine?">
      <p>
        An imaginary computer that is as simple as possible. It has an endless
        paper tape, a head that reads and writes one symbol at a time, and a
        short list of rules.
      </p>
      <p>
        That sounds too basic to be useful, yet any calculation a modern
        computer can do, a Turing machine can do too. It would just take many
        more steps.
      </p>
    </TextSection>
    <TextSection title="Why was it invented?">
      <p>
        In 1928, David Hilbert and Wilhelm Ackermann asked whether a mechanical
        method could decide if any statement in logic is provable. To answer
        that, someone first had to define what a “mechanical method” is.
      </p>
      <p>
        Alan Turing did so in his 1936 paper “On Computable Numbers”. He
        pictured a person working with pencil and paper, and reduced what they
        do to a machine with a tape. He then proved that some problems can’t be
        solved by any such machine, so the answer was no.
      </p>
      <p>
        Alonzo Church reached the same answer in the same year by a different
        route. He was also the one who named it the “Turing machine”.
      </p>
    </TextSection>
    <TextSection title="Why does it still matter?">
      <p>
        The same paper described one machine that could imitate any other by
        reading its rules from the tape. That is the idea of software: one
        machine, many programs.
      </p>
      <p>
        It also set a limit. No program can look at every other program and
        always tell whether it will finish. This is known as the halting
        problem, and faster computers don’t change it.
      </p>
    </TextSection>
  </div>
);
