// src/app/map/_components/PanelToggleBar.tsx
"use client";

import { usePanelStore } from "../_stores/usePanelStore";

export default function PanelToggleBar() {
  const panels = usePanelStore((s) => s.panels);
  const toggle = usePanelStore((s) => s.toggle);

  const Btn = (key: "search" | "wishlist" | "chatbot", label: string) => (
    <button
      onClick={() => toggle(key)}
      className={`rounded px-3 py-2 border bg-white shadow-sm ${
        panels[key].open ? "bg-gray-100" : "hover:bg-gray-50"
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="absolute left-3 top-3 z-10 flex gap-2">
      {Btn("search", "검색")}
      {Btn("wishlist", "위시")}
      {Btn("chatbot", "AI")}
    </div>
  );
}
