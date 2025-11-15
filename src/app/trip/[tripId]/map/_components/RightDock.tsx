// src/app/map/_components/RightDock.tsx
"use client";

import { usePanelStore } from "../_stores/usePanelStore";
import DockPanel from "./DockPanel";
import ChatbotPanel from "./ChatbotPanel";

export default function RightDock() {
  const { panels, toggle } = usePanelStore();

  return (
    <DockPanel
      side="right"
      tabTop={64}
      width={panels.chatbot.width}
      open={panels.chatbot.open}
      label="AI"
      onToggle={() => toggle("chatbot")}
    >
      <ChatbotPanel />
    </DockPanel>
  );
}
