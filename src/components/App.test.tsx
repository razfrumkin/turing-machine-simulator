import { render, screen } from "@testing-library/react";
import { beforeEach, expect, test, vi } from "vitest";
import { App } from "@/components/App";
import { loadCompiler } from "@/utils";

vi.mock("@/utils", () => ({ loadCompiler: vi.fn() }));

beforeEach(() => {
  vi.mocked(loadCompiler).mockReset();
});

test("says the compiler is loading, then ready", async () => {
  vi.mocked(loadCompiler).mockResolvedValue({ version: "1.2.3" });
  render(<App />);

  expect(screen.getByText("Loading the compiler…")).toBeInTheDocument();
  expect(
    await screen.findByText("Compiler 1.2.3 is ready."),
  ).toBeInTheDocument();
});

test("tells the user when the compiler fails to load", async () => {
  const logError = vi.spyOn(console, "error").mockReturnValue();
  vi.mocked(loadCompiler).mockRejectedValue(new Error("offline"));
  render(<App />);

  expect(await screen.findByRole("alert")).toHaveTextContent("couldn’t load");
  expect(logError).toHaveBeenCalledOnce();
});
