// src/app/map/_stores/usePanelStore.ts
import { create } from "zustand";

type Panel = "search" | "wishlist" | "chatbot";
type Side = "left" | "right";
type PanelConfig = { open: boolean; width: number; side: Side };
type PanelMap = Record<Panel, PanelConfig>;

type PanelStore = {
  panels: PanelMap;
  isOpen: (p: Panel) => boolean;
  open: (p: Panel) => void;
  close: (p: Panel) => void;
  toggle: (p: Panel) => void;
  closeAll: () => void;
  setWidth: (p: Panel, w: number) => void;
};

export const usePanelStore = create<PanelStore>((set, get) => ({
  panels: {
    search: { open: false, width: 360, side: "left" },
    wishlist: { open: false, width: 360, side: "left" },
    chatbot: { open: false, width: 420, side: "right" },
  },
  isOpen: (p) => get().panels[p].open,
  open: (p) => set((s) => ({ panels: { ...s.panels, [p]: { ...s.panels[p], open: true } } })),
  close: (p) => set((s) => ({ panels: { ...s.panels, [p]: { ...s.panels[p], open: false } } })),
  toggle: (p) =>
    set((s) => ({
      panels: { ...s.panels, [p]: { ...s.panels[p], open: !s.panels[p].open } },
    })),
  closeAll: () =>
    set((s) => {
      const next: PanelMap = { ...s.panels };
      (Object.keys(next) as Panel[]).forEach((k) => {
        next[k] = { ...next[k], open: false };
      });
      return { panels: next };
    }),
  setWidth: (p, w) => set((s) => ({ panels: { ...s.panels, [p]: { ...s.panels[p], width: w } } })),
}));
