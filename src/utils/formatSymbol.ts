import { BLANK } from "@/constants";

export const formatSymbol = (symbol: string): string =>
  symbol === BLANK ? "blank" : `'${symbol}'`;
