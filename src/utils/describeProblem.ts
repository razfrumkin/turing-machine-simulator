import type { Expected, Problem } from "@compiler";
import { formatSymbol } from "@/utils/formatSymbol";

const EXPECTED_LABELS: Readonly<Record<Expected, string>> = {
  declaration: "a state or a definition",
  stateKeyword: "the word state",
  stateName: "a name for the state",
  constantName: "a name for the constant",
  constantValue: "a character in quotes, such as '1'",
  openBrace: "{ to start the state",
  closeBrace: "} to end the state",
  caseOrCloseBrace: "a case, or } to end the state",
  slash: "/ and then the character to write",
  writeSymbol: "the character to write",
  comma: "a comma before the direction",
  direction: "a direction, L or R",
  arrow: "-> and then the next state",
  target: "the next state, or self",
};

export const describeProblem = (problem: Problem): string => {
  switch (problem.type) {
    case "illegalCharacter":
      return `${problem.text} can’t be used here`;
    case "unclosedComment":
      return "This comment never ends. Close it with #";
    case "unclosedCharacter":
      return "The closing quote is missing";
    case "emptyCharacter":
      return "Put one character between the quotes. A blank is ' '";
    case "characterTooLong":
      return "Only one character fits between the quotes";
    case "incompleteArrow":
      return "An arrow is written ->";
    case "unexpectedToken":
      return `Expected ${EXPECTED_LABELS[problem.expected]}`;
    case "duplicateName":
      return `The name ${problem.name} is already used`;
    case "duplicateCase":
      return `This state already has a case for ${formatSymbol(problem.symbol)}`;
    case "unknownState":
      return `There is no state called ${problem.name}`;
    case "unknownConstant":
      return `There is no constant called ${problem.name}`;
    case "missingInitialState":
      return "One state must be marked initial";
    case "multipleInitialStates":
      return "Only one state can be initial";
  }
};
