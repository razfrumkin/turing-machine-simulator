import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { App } from "@/components";
import { useMachineStore } from "@/stores";
import { loadTestCompiler } from "@/test";
import { loadCompiler } from "@/utils/loadCompiler";

vi.mock("@/utils/loadCompiler", () => ({ loadCompiler: vi.fn() }));

const compiler = await loadTestCompiler();

/** At the starting speed of 2x. */
const STEP_DELAY = 500;

const button = (name: string): HTMLElement =>
  screen.getByRole("button", { name });
const press = (name: string): void => {
  fireEvent.click(button(name));
};
const wait = (milliseconds: number): void => {
  act(() => {
    vi.advanceTimersByTime(milliseconds);
  });
};
const tape = (): string | null =>
  screen.getByRole("img").getAttribute("aria-label");
const status = (): string | null => screen.getByRole("status").textContent;
const typeInput = (text: string): void => {
  fireEvent.change(screen.getByLabelText("Input"), { target: { value: text } });
};

const renderApp = async (): Promise<void> => {
  render(<App />);
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0);
  });
};

beforeEach(() => {
  vi.useFakeTimers();
  vi.mocked(loadCompiler).mockResolvedValue(compiler);
  useMachineStore.setState(useMachineStore.getInitialState(), true);
});

afterEach(() => {
  vi.useRealTimers();
});

test("starts with the example program ready on the tape", async () => {
  await renderApp();

  expect(tape()).toBe("Tape: 1011. The head reads '1'.");
  expect(status()).toBe("Ready. Step 0, state right, the head reads '1'.");
});

test("runs until the machine halts, and says so", async () => {
  await renderApp();
  press("Run");
  expect(status()).toBe("Running");

  wait(STEP_DELAY * 20);

  expect(status()).toBe("Halted in state done after 8 steps. Tape: 1100.");
  expect(screen.getByText("Halted")).toBeVisible();
  expect(button("Run")).toHaveAttribute("aria-disabled", "true");
});

test("keeps keyboard focus on the button when the machine halts", async () => {
  await renderApp();
  button("Run").focus();
  press("Run");
  wait(STEP_DELAY * 20);

  expect(button("Run")).toHaveFocus();
});

test("takes one step when Step is pressed after pausing", async () => {
  await renderApp();
  press("Run");
  wait(STEP_DELAY);
  press("Pause");
  press("Step");
  wait(STEP_DELAY * 10);

  expect(status()).toContain("Paused. Step 3");
});

test("steps back to the start", async () => {
  await renderApp();
  press("Step");
  press("Step");
  press("Step back");
  expect(status()).toContain("Paused. Step 1");

  press("Step back");
  expect(status()).toContain("Ready. Step 0");
  expect(button("Step back")).toHaveAttribute("aria-disabled", "true");
});

test("resetting during a run stops it and leaves the input usable", async () => {
  await renderApp();
  press("Run");
  wait(STEP_DELAY * 2);
  press("Reset");
  wait(STEP_DELAY * 10);
  expect(status()).toContain("Ready. Step 0");

  typeInput("111");
  press("Put on tape");
  expect(tape()).toBe("Tape: 111. The head reads '1'.");
});

test("loading a new machine during a run stops the old one", async () => {
  await renderApp();
  press("Run");
  const result = compiler.compile("initial state other {}");

  if (result.type === "failure") {
    throw new Error("Expected the program to compile");
  }

  act(() => {
    useMachineStore.getState().loadMachine(result.machine);
  });
  wait(STEP_DELAY * 10);

  expect(status()).toBe("Halted in state other after 0 steps. Tape: 1011.");
});

test("keeps leading spaces in the input", async () => {
  await renderApp();
  typeInput("  1");
  press("Put on tape");

  expect(tape()).toBe("Tape: 1. The head reads blank.");
});

test("explains why a combined emoji can't go on the tape", async () => {
  await renderApp();
  typeInput("👨‍👩‍👧");
  press("Put on tape");

  expect(screen.getByRole("alert")).toHaveTextContent("several characters");
  expect(screen.getByLabelText("Input")).toBeInvalid();
  expect(tape()).toBe("Tape: 1011. The head reads '1'.");
});

test("follows a speed change during a run", async () => {
  await renderApp();
  press("Run");
  fireEvent.change(screen.getByLabelText("Speed"), { target: { value: "20" } });
  wait(50 * 3);

  expect(
    useMachineStore.getState().session?.moment.configuration,
  ).toHaveProperty("stepCount", 4);
});

test("tells the user when the compiler fails to load", async () => {
  const logError = vi.spyOn(console, "error").mockReturnValue();
  vi.mocked(loadCompiler).mockRejectedValue(new Error("offline"));
  await renderApp();

  expect(screen.getByRole("alert")).toHaveTextContent("couldn’t load");
  expect(logError).toHaveBeenCalledOnce();
  expect(button("Run")).toHaveAttribute("aria-disabled", "true");
});
