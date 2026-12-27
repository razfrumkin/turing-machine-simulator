import { EditorView } from "@codemirror/view";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { App } from "@/components";
import {
  CHECK_DELAY,
  CONSOLE_LIMIT,
  COPY_MESSAGE_TIME,
  EXAMPLES,
  GUIDE_SAMPLES,
  STORAGE_KEYS,
} from "@/constants";
import {
  useConsoleStore,
  useMachineStore,
  useProgramStore,
  useSettingsStore,
  useTooltipStore,
} from "@/stores";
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
const statusOf = (region: string): string | null =>
  within(screen.getByRole("region", { name: region })).getAllByRole("status")[0]
    ?.textContent ?? null;
const status = (): string | null => statusOf("Machine");
const codeStatus = (): string | null => statusOf("Code");
const editor = (): EditorView => {
  const view = EditorView.findFromDOM(
    screen.getByRole("textbox", { name: "Code" }),
  );

  if (view === null) {
    throw new Error("Expected the code editor to be on the page");
  }

  return view;
};
const replaceCode = (source: string): void => {
  act(() => {
    const { state } = editor();
    editor().dispatch({
      changes: { from: 0, to: state.doc.length, insert: source },
    });
  });
};
const tooltip = (): string | undefined =>
  document.querySelector(".cm-note")?.textContent;
const pressOnTape = (key: string): void => {
  fireEvent.keyDown(screen.getByLabelText("Tape input"), { key });
};
const typeInput = (text: string): void => {
  fireEvent.change(screen.getByLabelText("Tape input"), {
    target: { value: text },
  });
};

const renderApp = async (): Promise<void> => {
  render(<App />);
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0);
  });
};

const resetStores = (): void => {
  useConsoleStore.setState(useConsoleStore.getInitialState(), true);
  useMachineStore.setState(useMachineStore.getInitialState(), true);
  useProgramStore.setState(useProgramStore.getInitialState(), true);
  useSettingsStore.setState(useSettingsStore.getInitialState(), true);
  useTooltipStore.setState(useTooltipStore.getInitialState(), true);
  localStorage.clear();
};

beforeEach(() => {
  vi.useFakeTimers();
  vi.mocked(loadCompiler).mockResolvedValue(compiler);
  resetStores();
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

test("starts with the example program ready on the tape", async () => {
  await renderApp();

  expect(tape()).toBe("Tape: 1011. The head reads '1'.");
  expect(status()).toBe(
    "Ready in state right. Tape: 1011. The head reads '1'.",
  );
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
  expect(status()).toContain("Ready in state right. Tape: 1011.");
  expect(button("Step back")).toHaveAttribute("aria-disabled", "true");
});

test("resetting during a run stops it and leaves the input usable", async () => {
  await renderApp();
  press("Run");
  wait(STEP_DELAY * 2);
  press("Reset");
  wait(STEP_DELAY * 10);
  expect(status()).toContain("Ready in state right. Tape: 1011.");

  typeInput("111");
  pressOnTape("Enter");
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
  pressOnTape("Enter");

  expect(tape()).toBe("Tape: 1. The head reads blank.");
});

test("explains why a combined emoji can't go on the tape", async () => {
  await renderApp();
  typeInput("👨‍👩‍👧");

  expect(screen.getByRole("alert")).toHaveTextContent("needs several cells");
  expect(screen.getByLabelText("Tape input")).toHaveValue("1011");

  pressOnTape("Enter");
  expect(screen.queryByRole("alert")).toBeNull();
  expect(tape()).toBe("Tape: 1011. The head reads '1'.");
});

test("puts typed text on the tape when the tape loses focus", async () => {
  await renderApp();
  typeInput("10");
  expect(tape()).toBe("Tape: 1011. The head reads '1'.");

  fireEvent.blur(screen.getByLabelText("Tape input"));
  expect(tape()).toBe("Tape: 10. The head reads '1'.");
});

test("cancels typing on the tape with Escape", async () => {
  await renderApp();
  typeInput("10");
  pressOnTape("Escape");

  expect(screen.getByLabelText("Tape input")).toHaveValue("1011");
  expect(tape()).toBe("Tape: 1011. The head reads '1'.");
});

test("keeps a run where it is when the tape is only visited", async () => {
  await renderApp();
  press("Step");
  fireEvent.focus(screen.getByLabelText("Tape input"));
  fireEvent.blur(screen.getByLabelText("Tape input"));

  expect(status()).toContain("Paused. Step 1");
});

test("starts again from the result of a run", async () => {
  await renderApp();
  press("Run");
  expect(screen.getByLabelText("Tape input")).toHaveAttribute("readonly");
  wait(STEP_DELAY * 20);
  expect(screen.getByLabelText("Tape input")).toHaveValue("1100");

  pressOnTape("Enter");
  expect(status()).toBe(
    "Ready in state right. Tape: 1100. The head reads '1'.",
  );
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

const TYPO = "initial state a { '1' / '0', R -> b }";

test("colors the code with the compiler's own lexer", async () => {
  await renderApp();
  replaceCode("define x '1' # note #");

  const colored = Array.from(
    document.querySelectorAll(".cm-line span"),
    ({ className, textContent }) => [className, textContent],
  );

  expect(colored).toEqual([
    ["cm-keyword", "define"],
    ["cm-constant", "x"],
    ["cm-character", "'1'"],
    ["cm-comment", "# note #"],
  ]);
});

test("underlines an error shortly after typing stops", async () => {
  await renderApp();
  replaceCode(TYPO);
  expect(document.querySelector(".cm-lintRange-error")).toBeNull();

  wait(CHECK_DELAY);

  expect(document.querySelector(".cm-lintRange-error")).toHaveTextContent("b");
  expect(codeStatus()).toBe("1 error");
});

test("explains the error at the cursor until Escape is pressed", async () => {
  await renderApp();
  replaceCode(TYPO);
  wait(CHECK_DELAY);
  act(() => {
    editor().dispatch({ selection: { anchor: TYPO.indexOf("b }") } });
  });
  expect(tooltip()).toBe("There is no state called b");

  fireEvent.keyDown(document.body, { key: "Escape" });
  expect(tooltip()).toBeUndefined();
});

test("keeps the old machine running while the code is edited", async () => {
  await renderApp();
  press("Run");
  replaceCode(TYPO);
  expect(codeStatus()).toBe("Changed since last compile");
  expect(document.querySelector(".cm-activeCase")).toBeNull();

  wait(STEP_DELAY * 20);

  expect(status()).toBe("Halted in state done after 8 steps. Tape: 1100.");
});

test("shows the first error instead of compiling broken code", async () => {
  await renderApp();
  replaceCode(TYPO);
  press("Compile");

  expect(tooltip()).toBe("There is no state called b");
  expect(status()).toBe(
    "Ready in state right. Tape: 1011. The head reads '1'.",
  );
});

test("puts the new machine on the tape when the code compiles", async () => {
  await renderApp();
  replaceCode("initial state other {}");
  press("Compile");

  expect(codeStatus()).toBe("Compiled");
  expect(status()).toBe("Halted in state other after 0 steps. Tape: 1011.");
});

test("highlights the case that runs next", async () => {
  await renderApp();
  expect(document.querySelector(".cm-activeCase")).toHaveTextContent(
    "'1' / '1', R -> self",
  );

  press("Step");

  expect(document.querySelector(".cm-activeCase")).toHaveTextContent(
    "'0' / '0', R -> self",
  );
});

const openConsole = (): void => {
  fireEvent.click(screen.getByRole("tab", { name: "Console" }));
};
/** What the console says, without the times. */
const logged = (): readonly (string | null | undefined)[] =>
  within(screen.getByRole("region", { name: "Console" }))
    .queryAllByRole("listitem")
    .map((line) => line.lastElementChild?.textContent);

test("logs every step and says when the machine halts", async () => {
  await renderApp();
  openConsole();
  press("Run");
  wait(STEP_DELAY * 20);

  const lines = logged();
  expect(lines).toHaveLength(10);
  expect(lines.slice(0, 2)).toEqual([
    "Compiled 3 states",
    "right: read '1', wrote '1', moved right → right",
  ]);
  expect(lines.slice(-2)).toEqual([
    "carry: read '0', wrote '1', moved left → done",
    "Halted in done after 8 steps",
  ]);
});

test("logs stepping back, resetting and new input", async () => {
  await renderApp();
  openConsole();
  press("Step");
  press("Step back");
  press("Step");
  press("Reset");
  typeInput("111");
  pressOnTape("Enter");

  expect(logged().slice(2)).toEqual([
    "Stepped back to step 0",
    "right: read '1', wrote '1', moved right → right",
    "Reset to the start",
    "Put 111 on the tape",
  ]);
});

test("logs every compile error with its place", async () => {
  await renderApp();
  replaceCode(TYPO);
  press("Compile");
  openConsole();

  expect(logged().at(-1)).toBe(
    "Not compiled, 1 error\nLine 1, column 35: There is no state called b",
  );
});

test("clears the console", async () => {
  await renderApp();
  openConsole();
  press("Clear");

  expect(logged()).toEqual([]);
  expect(button("Clear")).toHaveAttribute("aria-disabled", "true");
});

test("keeps only the newest lines of a machine that never halts", async () => {
  await renderApp();
  replaceCode(
    "initial state a { ' ' / ' ', R -> self '1' / '1', R -> self '0' / '0', R -> self }",
  );
  press("Compile");
  press("Run");
  wait(STEP_DELAY * (CONSOLE_LIMIT + 20));

  expect(useConsoleStore.getState().entries).toHaveLength(CONSOLE_LIMIT);
  expect(status()).toBe("Running");
});

test("moves between tabs with the arrow keys", async () => {
  await renderApp();
  const code = screen.getByRole("tab", { name: "Code" });
  code.focus();
  fireEvent.keyDown(code, { key: "ArrowRight" });

  const consoleTab = screen.getByRole("tab", { name: "Console" });
  expect(consoleTab).toHaveFocus();
  expect(consoleTab).toHaveAttribute("aria-selected", "true");
  expect(code).toHaveAttribute("tabindex", "-1");
});

test("copies a guide example that runs as it is", async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal("navigator", { clipboard: { writeText } });
  await renderApp();
  fireEvent.click(screen.getByRole("tab", { name: "Guide" }));
  await act(async () => {
    press("Copy Add a one to the end");
    await vi.advanceTimersByTimeAsync(0);
  });

  expect(writeText).toHaveBeenCalledExactlyOnceWith(GUIDE_SAMPLES.addMark);
  expect(screen.getByText("Copied")).toBeVisible();

  wait(COPY_MESSAGE_TIME);
  expect(screen.queryByText("Copied")).toBeNull();
  vi.unstubAllGlobals();

  replaceCode(GUIDE_SAMPLES.addMark);
  press("Compile");
  typeInput("111");
  pressOnTape("Enter");
  press("Run");
  wait(STEP_DELAY * 20);

  expect(status()).toBe("Halted in state done after 4 steps. Tape: 1111.");
});

const exampleButton = (): HTMLElement =>
  screen.getByRole("button", { name: /^Example program/ });
const chooseExample = (name: string): void => {
  fireEvent.click(exampleButton());
  press(name);
};

const findSource = (name: string): string | undefined =>
  EXAMPLES.find((example) => example.name === name)?.source;

test("closes the examples when the page behind them is clicked", async () => {
  await renderApp();
  fireEvent.click(exampleButton());
  const scrim = document.querySelector(".scrim");

  expect(scrim).not.toBeNull();
  fireEvent.click(scrim ?? document.body);
  expect(exampleButton()).toHaveAttribute("aria-expanded", "false");
  expect(exampleButton()).toHaveFocus();
});

test("opens an example with its own tape", async () => {
  await renderApp();
  chooseExample("Copy a string");

  expect(editor().state.doc.toString()).toBe(findSource("Copy a string"));
  expect(screen.getByLabelText("Tape input")).toHaveValue("111");
  expect(status()).toBe("Ready in state each. Tape: 111. The head reads '1'.");
  expect(codeStatus()).toBe("Compiled");
  expect(screen.queryByRole("dialog")).toBeNull();
});

test("asks before an example replaces the user's code", async () => {
  await renderApp();
  replaceCode(TYPO);
  chooseExample("Even or odd");

  expect(screen.getByRole("dialog")).toHaveAccessibleName("Replace your code?");
  press("Keep my code");
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(editor().state.doc.toString()).toBe(TYPO);

  chooseExample("Even or odd");
  press("Replace my code");
  expect(editor().state.doc.toString()).toBe(findSource("Even or odd"));
});

/** What the stores do when the page opens. */
const readStorage = async (): Promise<void> => {
  await act(async () => {
    await useMachineStore.persist.rehydrate();
    await useProgramStore.persist.rehydrate();
    await useSettingsStore.persist.rehydrate();
  });
};

test("brings back the program, the input and the settings", async () => {
  await renderApp();
  replaceCode("initial state mine {}");
  typeInput(" 01");
  pressOnTape("Enter");
  press("Larger text");
  fireEvent.change(screen.getByLabelText("Speed"), { target: { value: "5" } });
  const saved = Object.values(STORAGE_KEYS).map(
    (key) => [key, localStorage.getItem(key) ?? ""] as const,
  );
  cleanup();
  resetStores();
  saved.forEach(([key, value]) => {
    localStorage.setItem(key, value);
  });
  await readStorage();
  await renderApp();

  expect(editor().state.doc.toString()).toBe("initial state mine {}");
  expect(screen.getByLabelText("Tape input")).toHaveValue(" 01");
  expect(screen.getByLabelText("Speed")).toHaveValue("5");
  expect(useSettingsStore.getState().fontSize).toBe(18);
  expect(status()).toBe("Halted in state mine after 0 steps. Tape: 01.");
});

test.each([
  '{"state":{"source":5,"speed":3,"fontSize":-1,"theme":"blue","split":99},"version":0}',
  '{"state":null,"version":0}',
])("ignores damaged saved data: %s", async (damaged) => {
  Object.values(STORAGE_KEYS).forEach((key) => {
    localStorage.setItem(key, damaged);
  });
  await readStorage();
  await renderApp();

  expect(editor().state.doc.toString()).toBe(EXAMPLES[0]?.source);
  expect(useMachineStore.getState().speed).toBe(2);
  expect(useSettingsStore.getState()).toMatchObject({
    fontSize: 16,
    theme: "system",
    split: 58,
  });
});

test("keeps working when the browser can't save", async () => {
  const logError = vi.spyOn(console, "error").mockReturnValue();
  const setItem = vi
    .spyOn(Storage.prototype, "setItem")
    .mockImplementation(() => {
      throw new DOMException("full", "QuotaExceededError");
    });
  await renderApp();
  replaceCode("initial state other {}");
  press("Compile");

  expect(status()).toContain("Halted in state other");
  expect(logError).toHaveBeenCalled();
  setItem.mockRestore();
  logError.mockRestore();
});

test("switches the theme, then goes back to following the system", async () => {
  await renderApp();
  press("Use the dark theme");
  expect(document.documentElement).toHaveAttribute("data-theme", "dark");

  press("Use the light theme");
  expect(document.documentElement).toHaveAttribute("data-theme", "system");
});

test("copies what's on the tape now", async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal("navigator", { clipboard: { writeText } });
  await renderApp();
  press("Run");
  wait(STEP_DELAY * 20);
  await act(async () => {
    press("Copy the tape");
    await vi.advanceTimersByTimeAsync(0);
  });
  vi.unstubAllGlobals();

  expect(writeText).toHaveBeenCalledExactlyOnceWith("1100");
  expect(screen.getByText("Copied the tape")).toBeInTheDocument();
});

test("explains when the browser blocks copying", async () => {
  const warn = vi.spyOn(console, "warn").mockReturnValue();
  const writeText = vi.fn().mockRejectedValue(new Error("blocked"));
  vi.stubGlobal("navigator", { clipboard: { writeText } });
  await renderApp();
  await act(async () => {
    press("Copy the tape");
    await vi.advanceTimersByTimeAsync(0);
  });
  vi.unstubAllGlobals();
  warn.mockRestore();

  expect(screen.getByText(/Couldn’t copy the tape/)).toBeVisible();
});

test("resizes the panels with the arrow keys, within limits", async () => {
  await renderApp();
  const divider = screen.getByLabelText("Width of the code");
  fireEvent.keyDown(divider, { key: "ArrowLeft" });
  expect(divider).toHaveValue("56");

  for (let presses = 0; presses < 20; presses += 1) {
    fireEvent.keyDown(divider, { key: "ArrowRight" });
  }

  expect(divider).toHaveValue("70");
  expect(divider).toHaveAttribute("aria-valuetext", "70%");
});

test("closes the examples with Escape and returns to the button", async () => {
  await renderApp();
  fireEvent.click(exampleButton());
  fireEvent.keyDown(exampleButton(), { key: "ArrowDown" });
  expect(button("Add one")).toHaveFocus();
  expect(button("Add one")).toHaveAttribute("aria-current", "true");

  fireEvent.keyDown(button("Add one"), { key: "ArrowDown" });
  expect(button("Subtract one")).toHaveFocus();

  fireEvent.keyDown(button("Subtract one"), { key: "Escape" });
  expect(screen.queryByRole("button", { name: "Subtract one" })).toBeNull();
  expect(exampleButton()).toHaveFocus();
});

/** jsdom has no layout, so the test says how wide text is. */
const setTextWidth = (width: number): void => {
  vi.spyOn(Element.prototype, "scrollWidth", "get").mockReturnValue(width);
};
const LONG_NAME = "a_state_with_a_very_long_name";
/** The name itself, then the tooltip when it's open. */
const countNames = (): number => screen.getAllByText(LONG_NAME).length;

test("shows the whole name of a state that's cut off", async () => {
  setTextWidth(500);
  await renderApp();
  replaceCode(`initial state ${LONG_NAME} {}`);
  press("Compile");
  expect(countNames()).toBe(1);

  press(LONG_NAME);
  expect(countNames()).toBe(2);

  fireEvent.keyDown(document.body, { key: "Escape" });
  expect(countNames()).toBe(1);
});

test("doesn't make a button of a state name that fits", async () => {
  await renderApp();

  expect(screen.getByText("right", { selector: "span" })).toBeVisible();
  expect(screen.queryByRole("button", { name: "right" })).toBeNull();
});

test("shows what an icon button does when hovering it", async () => {
  await renderApp();
  fireEvent.pointerEnter(button("Step"), { pointerType: "mouse" });
  expect(screen.queryByText("Step")).toBeNull();

  wait(300);
  expect(screen.getByText("Step")).toBeVisible();

  fireEvent.pointerEnter(button("Copy the tape"), { pointerType: "mouse" });
  wait(300);
  expect(screen.queryByText("Step")).toBeNull();
  expect(screen.getByText("Copy the tape")).toBeVisible();

  fireEvent.pointerDown(button("Copy the tape"));
  expect(screen.queryByText("Copy the tape")).toBeNull();
});

test("says one step, not one steps", async () => {
  await renderApp();
  replaceCode("initial state a { '1' / '1', R -> b } state b {}");
  press("Compile");
  press("Step");

  expect(status()).toContain("Halted in state b after 1 step.");
});

test("tells screen readers what's on the tape after it changes", async () => {
  await renderApp();
  typeInput("11");
  pressOnTape("Enter");

  expect(status()).toBe("Ready in state right. Tape: 11. The head reads '1'.");
});

test("tells screen readers which line an error is on", async () => {
  await renderApp();
  replaceCode("initial state a {\n  '1' / '1', R -> b\n}");
  press("Compile");

  expect(document.querySelector(".cm-announced")).toHaveTextContent(
    "Line 2: There is no state called b",
  );
});
