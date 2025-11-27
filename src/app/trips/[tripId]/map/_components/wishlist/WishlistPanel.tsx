// "use client";

// import { useEffect, useMemo, useState } from "react";
// import type { Place } from "@/app/trips/_types/place";
// import WishlistBaseTab from "./WishlistBaseTab";
// import WishlistTodayTab from "./WishlistTodayTab";

// type Props = {
//   travelDate: string;             // "2025-12-27"
//   items: Place[];                 // 위시리스트 전체
//   todayItems?: Place[];           // 오늘 일정에 포함된 장소들 (백엔드용)
//   onRemove?: (place: Place) => void | Promise<void>;
//   onSelectPlace?: (p: Place) => void;  // 지도 포커싱
//   onToggleToday?: (id: string, next: boolean) => void;

//   // 하단 CTA 콜백
//   onAskAI?: (items: Place[]) => void;             // AI 일정 짜기
//   onCreateTodayNote?: (items: Place[]) => void;   // 오늘의 일정 탭에서 사용
// };

// function reorder<T>(list: T[], startIndex: number, endIndex: number): T[] {
//   const result = [...list];
//   const [removed] = result.splice(startIndex, 1);
//   result.splice(endIndex, 0, removed);
//   return result;
// }

// export default function WishlistPanel({
//   travelDate,
//   items,
//   todayItems,
//   onRemove,
//   onSelectPlace,
//   onToggleToday,
//   onAskAI,
//   onCreateTodayNote,
// }: Props) {
//   const [tab, setTab] = useState<"base" | "today">("base");
//   const [activeId, setActiveId] = useState<string | null>(null);

//   // 🔹 오늘 탭용 순서 상태
//   const [todayList, setTodayList] = useState<Place[]>([]);

//   // 🔹 백엔드 todayItems 변경 시 동기화
//   useEffect(() => {
//     setTodayList(todayItems ?? []);
//   }, [todayItems]);

//   // 🔹 "오늘" 버튼 토글 상태 (AI 후보)
//   const [markedTodayIds, setMarkedTodayIds] = useState<string[]>([]);
//   const markedSet = useMemo(() => new Set(markedTodayIds), [markedTodayIds]);

//   const baseCount = items.length;
//   const todayCount = todayList.length;

//   const dateLabel = useMemo(
//     () => travelDate?.replaceAll("-", ".") ?? "",
//     [travelDate]
//   );

//   function handleFocusPlace(p: Place) {
//     setActiveId(p.id);
//     onSelectPlace?.(p);
//   }

//   function handleToggleToday(id: string) {
//     setMarkedTodayIds((prev) => {
//       const exists = prev.includes(id);
//       const next = exists ? prev.filter((x) => x !== id) : [...prev, id];
//       onToggleToday?.(id, !exists);
//       return next;
//     });
//   }

//   function handleReorderToday(startIndex: number, endIndex: number) {
//     setTodayList((prev) => reorder(prev, startIndex, endIndex));
//   }

//   return (
//     <div className="flex h-full min-h-0 flex-col pt-[64px]">
//       {/* 상단: 타이틀/날짜/탭 버튼 */}
//       <div className="px-4 pt-4 pb-2">
//         <h2 className="text-sm font-semibold text-gray-800">위시리스트</h2>
//         <p className="text-[11px] text-gray-500 mt-1">{dateLabel}</p>

//         <div
//           className="mt-2 flex gap-1.5"
//           role="tablist"
//           aria-label="위시리스트 보기 전환"
//         >
//           <button
//             role="tab"
//             aria-selected={tab === "base"}
//             onClick={() => setTab("base")}
//             className={[
//               "inline-flex items-center rounded-[8px] border text-[11px] px-2 py-1 transition",
//               tab === "base"
//                 ? "bg-[#008CFF] border-[#008CFF] text-white shadow-sm"
//                 : "bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100",
//             ].join(" ")}
//             title="기본(전체 위시)"
//           >
//             기본 <span className="ml-1 opacity-80">({baseCount})</span>
//           </button>

//           <button
//             role="tab"
//             aria-selected={tab === "today"}
//             onClick={() => setTab("today")}
//             className={[
//               "inline-flex items-center rounded-[8px] border text-[11px] px-2 py-1 transition",
//               tab === "today"
//                 ? "bg-[#008CFF] border-[#008CFF] text-white shadow-sm"
//                 : "bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100",
//             ].join(" ")}
//             title="오늘의 일정"
//           >
//             오늘의 일정{" "}
//             <span className="ml-1 opacity-80">({todayCount})</span>
//           </button>
//         </div>
//       </div>

//       {/* 탭별 컨텐츠 */}
//       {tab === "base" ? (
//         <WishlistBaseTab
//           items={items}
//           activeId={activeId}
//           markedSet={markedSet}
//           onFocusPlace={handleFocusPlace}
//           onToggleToday={handleToggleToday}
//           onRemove={onRemove}
//           onAskAI={onAskAI}
//         />
//       ) : (
//         <WishlistTodayTab
//           items={todayList}
//           activeId={activeId}
//           onFocusPlace={handleFocusPlace}
//           onReorder={handleReorderToday}
//           onCreateTodayNote={onCreateTodayNote}
//         />
//       )}
//     </div>
//   );
// }


"use client";

import { useEffect, useMemo, useState } from "react";
import type { Place } from "@/app/trips/_types/place";
import WishlistBaseTab from "./WishlistBaseTab";
import WishlistTodayTab from "./WishlistTodayTab";

type Props = {
  travelDate: string;             
  items: Place[];                 
  todayItems?: Place[];           
  onRemove?: (place: Place) => void | Promise<void>;
  onSelectPlace?: (p: Place) => void;  
  onToggleToday?: (id: string, next: boolean) => void;

  // 하단 CTA
  onAskAI?: (items: Place[]) => void;             
  onCreateTodayNote?: (items: Place[]) => void;   
};

function reorder<T>(list: T[], startIndex: number, endIndex: number): T[] {
  const result = [...list];
  const [removed] = result.splice(startIndex, 1);
  result.splice(endIndex, 0, removed);
  return result;
}

export default function WishlistPanel({
  travelDate,
  items,
  todayItems,
  onRemove,
  onSelectPlace,
  onToggleToday,
  onAskAI,
  onCreateTodayNote,
}: Props) {
  const [tab, setTab] = useState<"base" | "today">("base");
  const [activeId, setActiveId] = useState<string | null>(null);

  // ⭐ 오늘 일정용 내부 상태 (todayItems 변경될 때마다 동기화됨)
  const [todayList, setTodayList] = useState<Place[]>([]);

  // 🔥 백엔드 todayItems가 갱신되면 UI 즉시 업데이트
  useEffect(() => {
    setTodayList(todayItems ?? []);
  }, [todayItems]);

  // 기본 위시리스트
  const baseCount = items.length;
  const todayCount = todayList.length;

  const dateLabel = useMemo(
    () => travelDate?.replaceAll("-", ".") ?? "",
    [travelDate]
  );

  // 장소 포커싱
  function handleFocusPlace(p: Place) {
    setActiveId(p.id);
    onSelectPlace?.(p);
  }

  // 오늘 토글 (기본 탭에서 아이콘 눌렀을 때)
  const [markedTodayIds, setMarkedTodayIds] = useState<string[]>([]);
  const markedSet = useMemo(() => new Set(markedTodayIds), [markedTodayIds]);

  function handleToggleToday(id: string) {
    setMarkedTodayIds((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((x) => x !== id) : [...prev, id];
      onToggleToday?.(id, !exists);
      return next;
    });
  }

  // 오늘의 일정 순서 변경
  function handleReorderToday(startIndex: number, endIndex: number) {
    setTodayList((prev) => reorder(prev, startIndex, endIndex));
  }

  return (
    <div className="flex h-full min-h-0 flex-col pt-[64px]">
      {/* 상단 */}
      <div className="px-4 pt-4 pb-2">
        <h2 className="text-sm font-semibold text-gray-800">위시리스트</h2>
        <p className="text-[11px] text-gray-500 mt-1">{dateLabel}</p>

        {/* 탭 버튼 */}
        <div className="mt-2 flex gap-1.5" role="tablist">
          <button
            role="tab"
            aria-selected={tab === "base"}
            onClick={() => setTab("base")}
            className={[
              "inline-flex items-center rounded-[8px] border text-[11px] px-2 py-1 transition",
              tab === "base"
                ? "bg-[#008CFF] border-[#008CFF] text-white shadow-sm"
                : "bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100",
            ].join(" ")}
          >
            기본 <span className="ml-1 opacity-80">({baseCount})</span>
          </button>

          <button
            role="tab"
            aria-selected={tab === "today"}
            onClick={() => setTab("today")}
            className={[
              "inline-flex items-center rounded-[8px] border text-[11px] px-2 py-1 transition",
              tab === "today"
                ? "bg-[#008CFF] border-[#008CFF] text-white shadow-sm"
                : "bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100",
            ].join(" ")}
          >
            오늘의 일정 <span className="ml-1 opacity-80">({todayCount})</span>
          </button>
        </div>
      </div>

      {/* 탭 컨텐츠 */}
      {tab === "base" ? (
        <WishlistBaseTab
          items={items}
          activeId={activeId}
          markedSet={markedSet}
          onFocusPlace={handleFocusPlace}
          onToggleToday={handleToggleToday}
          onRemove={onRemove}
          onAskAI={onAskAI}
        />
      ) : (
        <WishlistTodayTab
          items={todayList}
          activeId={activeId}
          onFocusPlace={handleFocusPlace}
          onReorder={handleReorderToday}
          onCreateTodayNote={onCreateTodayNote}
        />
      )}
    </div>
  );
}
