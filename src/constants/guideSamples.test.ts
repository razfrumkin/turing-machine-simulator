import { expect, test } from "vitest";
import { GUIDE_SAMPLES } from "@/constants";
import { loadTestCompiler } from "@/test";

const { compile } = await loadTestCompiler();

test.each(Object.entries(GUIDE_SAMPLES))(
  "the %s sample compiles",
  (_, source) => {
    expect(compile(source).type).toBe("success");
  },
);
