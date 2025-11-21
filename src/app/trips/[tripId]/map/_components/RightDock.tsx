// "use client";

// import { usePanelStore } from "../_stores/usePanelStore";
// import DockPanel from "./DockPanel";
// import ChatbotPanel from "./ChatbotPanel";
// import type { Place } from "@/app/trips/_types/place";

// type RightDockProps = {
//   tripId: string;
//   candidates: Place[];
// };

// export default function RightDock({ tripId, candidates }: RightDockProps) {
//   const { panels, toggle } = usePanelStore();

//   return (
//     <DockPanel
//       side="right"
//       tabTop={64}
//       width={panels.chatbot.width}
//       open={panels.chatbot.open}
//       label="AI"
//       onToggle={() => toggle("chatbot")}
//     >
//       <ChatbotPanel
//         tripId={tripId}
//         candidates={candidates}
//       />
//     </DockPanel>
//   );
// }


"use client";

import { usePanelStore } from "../_stores/usePanelStore";
import DockPanel from "./DockPanel";
import ChatbotPanel from "./ChatbotPanel";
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
  date: string;
  candidates: Place[];

  /** 오늘 일정 (지금은 RightDock에서 직접 안 쓰지만, 상위(MapShell)와 타입 맞추기용) */
  todayItems: Place[];
  onTodayItemsChange: (items: Place[]) => void;

  /** 🔥 ChatbotPanel이 SSE로 받은 일정 JSON을 올려줄 콜백 */
  onScheduleFromAI: (items: AIScheduleItem[]) => void;
};

export default function RightDock({
  tripId,
  date,
  candidates,
  todayItems,
  onTodayItemsChange,
  onScheduleFromAI,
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
        candidates={candidates}
        onScheduleFromAI={onScheduleFromAI}
      />
    </DockPanel>
  );
}
