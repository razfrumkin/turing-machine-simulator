import type { ExampleGroupType } from "@/enums";

export interface Example {
  readonly name: string;
  readonly group: ExampleGroupType;
  readonly source: string;
  /** Something interesting to put on the tape for this program. */
  readonly input: string;
}
