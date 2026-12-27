import { createJSONStorage, type PersistStorage } from "zustand/middleware";

/** Saving is a convenience, so a full or blocked storage mustn't stop the app. */
const SAFE_STORAGE = {
  getItem: (name: string): string | null => localStorage.getItem(name),
  setItem: (name: string, value: string): void => {
    try {
      // A running machine changes its store often, but rarely what's saved.
      if (localStorage.getItem(name) !== value) {
        localStorage.setItem(name, value);
      }
    } catch (error) {
      console.error("Couldn’t save in this browser", error);
    }
  },
  removeItem: (name: string): void => {
    localStorage.removeItem(name);
  },
};

export const createSavedState = <T>(): PersistStorage<T> | undefined =>
  createJSONStorage<T>(() => SAFE_STORAGE);
