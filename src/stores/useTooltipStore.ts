import { create } from "zustand";
import type { TooltipStore } from "@/interfaces";

/** Shared, so that opening a tooltip closes the one before it. */
export const useTooltipStore = create<TooltipStore>()((set) => ({
  openId: null,
  open: (id) => {
    set({ openId: id });
  },
  close: (id) => {
    set(({ openId }) => ({ openId: openId === id ? null : openId }));
  },
}));
