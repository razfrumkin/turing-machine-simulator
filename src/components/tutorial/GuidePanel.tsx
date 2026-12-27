import type { FC } from "react";
import { CodeSample } from "@/components/tutorial/CodeSample";
import { InlineCode } from "@/components/tutorial/InlineCode";
import { TextSection } from "@/components/tutorial/TextSection";
import { GUIDE_SAMPLES } from "@/constants";
import type { Compiler } from "@/interfaces";

interface GuidePanelProps {
  readonly compiler: Compiler | null;
}

export const GuidePanel: FC<GuidePanelProps> = ({ compiler }) => (
  <div className="flex flex-col gap-7 px-4 pt-5 pb-8">
    <TextSection title="What the machine does">
      <p>
        It reads the symbol under the print head, types a symbol over it, moves
        one cell left or right, then changes state. It repeats this until the
        current state has no case for the symbol it reads. Then it halts.
      </p>
    </TextSection>
    <TextSection title="Try an example">
      <p>
        Every example here is a whole program. Copy it, paste it over the code
        and press Compile. Type a tape in Input, press Put on tape, then Run.
      </p>
    </TextSection>
    <TextSection title="Write a state">
      <p>
        Each line in a state is one case: the symbol to read, the symbol to
        write, the direction, then the next state. <InlineCode>L</InlineCode> is
        left, <InlineCode>R</InlineCode> is right, and{" "}
        <InlineCode>self</InlineCode> stays in the same state.
      </p>
      <CodeSample
        name="Swap ones and zeros"
        source={GUIDE_SAMPLES.flip}
        compiler={compiler}
      />
      <p>
        With <InlineCode>1011</InlineCode> on the tape it leaves{" "}
        <InlineCode>0100</InlineCode>. It halts at the first blank, because no
        case reads a blank.
      </p>
    </TextSection>
    <TextSection title="Move between states">
      <p>
        A machine has as many states as you like, and starts in the one marked{" "}
        <InlineCode>initial</InlineCode>. An empty state always halts, which
        makes it a clear place to finish.
      </p>
      <CodeSample
        name="Add a one to the end"
        source={GUIDE_SAMPLES.addMark}
        compiler={compiler}
      />
      <p>
        With <InlineCode>111</InlineCode> on the tape it leaves{" "}
        <InlineCode>1111</InlineCode>.
      </p>
    </TextSection>
    <TextSection title="Name a symbol">
      <p>
        A constant gives a symbol a name you can use in any case. Hover over the
        name, or tap it, to see what it stands for.
      </p>
      <CodeSample
        name="Erase a row of ones"
        source={GUIDE_SAMPLES.constant}
        compiler={compiler}
      />
    </TextSection>
    <TextSection title="Add a comment">
      <p>
        Anything between two <InlineCode>#</InlineCode> signs is ignored.
      </p>
      <CodeSample
        name="Walk to the end"
        source={GUIDE_SAMPLES.comment}
        compiler={compiler}
      />
    </TextSection>
    <TextSection title="Rules to remember">
      <ul className="flex list-disc flex-col gap-1.5 pl-5">
        <li>Exactly one state is initial.</li>
        <li>Extra spaces and line breaks don’t change anything.</li>
        <li>A state has at most one case for each symbol.</li>
        <li>
          A symbol is one character in quotes. A space,{" "}
          <InlineCode>{"' '"}</InlineCode>, is a blank cell. There are no escape
          codes such as <InlineCode>{"\\n"}</InlineCode>.
        </li>
        <li>
          Names use letters, digits and <InlineCode>_</InlineCode>, and don’t
          start with a digit. A state and a constant can’t share a name.
        </li>
        <li>
          These words can’t be names: <InlineCode>initial</InlineCode>,{" "}
          <InlineCode>state</InlineCode>, <InlineCode>define</InlineCode>,{" "}
          <InlineCode>self</InlineCode>, <InlineCode>L</InlineCode> and{" "}
          <InlineCode>R</InlineCode>.
        </li>
      </ul>
    </TextSection>
    <TextSection title="Keys in the editor">
      <ul className="flex list-disc flex-col gap-1.5 pl-5">
        <li>Tab indents. To leave the editor, press Escape, then Tab.</li>
        <li>F8 moves to the next error.</li>
      </ul>
    </TextSection>
  </div>
);
