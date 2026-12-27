import type { Session } from "@/interfaces";
import { findCase } from "@/utils/machine/findCase";

export const isHalted = ({ transitions, moment }: Session): boolean =>
  findCase(transitions, moment.configuration) === null;
