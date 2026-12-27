import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

afterEach(cleanup);

// jsdom has no media queries. Tests see a phone.
window.matchMedia = (media) =>
  Object.assign(new EventTarget(), {
    matches: false,
    media,
    onchange: null,
    addListener: () => undefined,
    removeListener: () => undefined,
  });

// jsdom has no layout, so it lacks what CodeMirror uses to measure text.
Range.prototype.getClientRects = () => document.body.getClientRects();
Range.prototype.getBoundingClientRect = () => new DOMRect();

// jsdom never changes sizes, so once at the start is enough.
window.ResizeObserver = class implements ResizeObserver {
  readonly #callback: ResizeObserverCallback;

  constructor(callback: ResizeObserverCallback) {
    this.#callback = callback;
  }

  observe(): void {
    this.#callback([], this);
  }

  unobserve(): void {
    return;
  }

  disconnect(): void {
    return;
  }
};

class FakeDialog {
  open = false;

  showModal(): void {
    this.open = true;
  }

  close(): void {
    this.open = false;
  }
}

// jsdom can't open dialogs. Real browsers also keep focus inside.
const { showModal, close } = Object.getOwnPropertyDescriptors(
  FakeDialog.prototype,
);
Object.defineProperties(HTMLDialogElement.prototype, { showModal, close });
