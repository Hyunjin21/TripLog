// "use client";

// import { usePanelStore } from "../_stores/usePanelStore";
// import DockPanel from "./DockPanel";
// import ChatbotPanel from "./ChatbotPanel";
// import type { Place } from "@/app/trips/_types/place";

// type RightDockProps = {
//   tripId: string;
//   candidates: Place[];
//   date: string; 
//   todayItems: Place[];
//   onTodayItemsChange: (items: Place[]) => void;
// };

// export default function RightDock({
//   tripId,
//   candidates,
//   date,
//   todayItems,
//   onTodayItemsChange
// }: RightDockProps) {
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
//         date={date}
//         todayItems={todayItems}
//         onTodayItemsChange={onTodayItemsChange}
//       />
//     </DockPanel>
//   );
// }

"use client";

import { usePanelStore } from "../_stores/usePanelStore";
import DockPanel from "./DockPanel";
import ChatbotPanel from "./ChatbotPanel";
import type { Place } from "@/app/trips/_types/place";

type RightDockProps = {
  tripId: string;
  candidates: Place[];
};

export default function RightDock({ tripId, candidates }: RightDockProps) {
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
      />
    </DockPanel>
  );
}
