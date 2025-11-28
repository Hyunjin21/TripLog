"use client";

import { usePanelStore } from "../_stores/usePanelStore";
import DockPanel from "./DockPanel";
import ChatbotPanel from "./chatbot/ChatbotPanel";
import type { Place } from "@/app/trips/_types/place";

/** ChatbotPanel / MapShell과 공유하는 AI 일정 타입 */
type AIScheduleItem = {
  visitOrder: number;
  wishlistId?: number;
  placeName: string;
  lat: number;
  lng: number;
  arrivalTime?: string;
  durationMinutes?: number;
  aiComment?: string;
};

type RightDockProps = {
  tripId: string;
  tripTitle: string; 
  travelDate: string;           // 🔁 date → travelDate
  candidates: Place[];

  /** 오늘 일정 (지금은 RightDock에서 직접 안 쓰지만, 상위(MapShell)와 타입 맞추기용) */
  todayItems: Place[];
  onTodayItemsChange: (items: Place[]) => void;

  /** 🔥 ChatbotPanel이 SSE로 받은 일정 JSON을 올려줄 콜백 */
  onScheduleFromAI: (items: AIScheduleItem[]) => void;

  /** ✅ 일정 확정 후 상위(MapShell)의 todayItems를 다시 불러오고 싶을 때 */
  onSchedulesApplied?: () => void;
  setDrawingSchedule?: (loading: boolean) => void;
  
};

export default function RightDock({
  tripId,
  tripTitle,
  travelDate,
  candidates,
  todayItems,
  onTodayItemsChange,
  onScheduleFromAI,
  onSchedulesApplied,
  setDrawingSchedule,
  
}: RightDockProps) {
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
      <ChatbotPanel
        tripId={tripId}
        tripTitle={tripTitle}
        travelDate={travelDate}
        candidates={candidates}
        onScheduleFromAI={onScheduleFromAI}
        // 🔥 여기! 일정 확정 후 MapShell에서 내려온 fetchTodaySchedules 호출
        onSchedulesApplied={onSchedulesApplied}
        onScheduleLoadingChange={setDrawingSchedule}
        
      />
    </DockPanel>
  );
}
