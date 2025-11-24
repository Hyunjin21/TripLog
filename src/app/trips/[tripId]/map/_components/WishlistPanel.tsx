// "use client";

// import React, { useMemo, useState } from "react";
// import Image from "next/image";

// export type Place = {
//   id: string;
//   name: string;
//   address?: string;
//   category?: string;
//   lat?: number;
//   lng?: number;
//   thumbnailUrl?: string;
// };

// type Props = {
//   travelDate: string;             // 🔁 date → travelDate  ("2025-12-27")
//   items: Place[];                 // 위시리스트 전체
//   todayItems?: Place[];           // 오늘 일정에 포함된 장소들 (백엔드용)
//   onRemove?: (place: Place) => void | Promise<void>; // 🔁 Promise도 허용
//   onSelectPlace?: (p: Place) => void;  // 지도 포커싱
//   onToggleToday?: (id: string, next: boolean) => void;

//   // 하단 CTA 콜백
//   onAskAI?: (items: Place[]) => void;             // AI 일정 짜기
//   onCreateTodayNote?: (items: Place[]) => void;   // 오늘의 일정 탭에서 사용
// };

// export default function WishlistPanel({
//   travelDate,          // 🔁 date 대신 travelDate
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

//   // ✅ "오늘" 버튼용 로컬 상태 (새로고침하면 날아가는 purely UI 상태)
//   const [markedTodayIds, setMarkedTodayIds] = useState<string[]>([]);
//   const markedSet = useMemo(
//     () => new Set(markedTodayIds),
//     [markedTodayIds]
//   );

//   // 오늘 탭에 보여줄 데이터: 백엔드에서 온 todayItems
//   const todayOnly = useMemo(() => todayItems ?? [], [todayItems]);

//   const baseCount = items.length;
//   const todayCount = todayOnly.length;

//   // 어떤 탭이냐에 따라 보여줄 리스트 선택
//   const visibleItems = tab === "base" ? items : todayOnly;

//   // 🔁 dateLabel도 travelDate 기준으로
//   const dateLabel = useMemo(
//     () => travelDate?.replaceAll("-", ".") ?? "",
//     [travelDate]
//   );

//   function handleFocusPlace(p: Place) {
//     setActiveId(p.id);
//     onSelectPlace?.(p);
//   }

//   // ✅ 오늘 토글: 로컬 markedTodayIds만 건드림 (백엔드/오늘의 일정 탭에는 영향 X)
//   function toggleToday(id: string) {
//     setMarkedTodayIds((prev) =>
//       prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
//     );
//   }

//   return (
//     <div className="flex h-full min-h-0 flex-col pt-[64px]">
//       {/* 상단: 작은 타이틀/날짜 */}
//       <div className="px-4 pt-4 pb-2">
//         <h2 className="text-sm font-semibold text-gray-800">위시리스트</h2>
//         <p className="text-[11px] text-gray-500 mt-1">{dateLabel}</p>

//         {/* 초소형 탭 */}
//         <div className="mt-2 flex gap-1.5" role="tablist" aria-label="위시리스트 보기 전환">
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
//             오늘의 일정 <span className="ml-1 opacity-80">({todayCount})</span>
//           </button>
//         </div>
//       </div>

//       {/* 리스트 */}
//       <div className="flex-1 overflow-y-auto px-4 pb-24">
//         {visibleItems.length === 0 ? (
//           <p className="text-sm text-gray-400 py-2">
//             {tab === "base"
//               ? "아직 저장된 장소가 없어요. 🔖"
//               : "오늘의 일정에 담긴 장소가 없어요."}
//           </p>
//         ) : (
//           <ul className="space-y-2">
//             {visibleItems.map((p) => {
//               const isActive = activeId === p.id;
//               const inTodayUI = markedSet.has(p.id); // ✅ UI용 today 상태
//               return (
//                 <li
//                   key={p.id}
//                   role="button"
//                   tabIndex={0}
//                   onClick={() => handleFocusPlace(p)}
//                   onKeyDown={(e) => {
//                     if (e.key === "Enter" || e.key === " ") {
//                       e.preventDefault();
//                       handleFocusPlace(p);
//                     }
//                   }}
//                   className={[
//                     "rounded-xl border bg-white p-3 shadow-sm transition",
//                     isActive
//                       ? "border-[#008CFF] ring-2 ring-[#008CFF]/20"
//                       : "border-gray-200 hover:border-gray-300",
//                   ].join(" ")}
//                 >
//                   <div className="flex items-start gap-3">
//                     {/* 썸네일 or 폴백 */}
//                     <div className="mt-1">
//                       {p.thumbnailUrl ? (
//                         <Image
//                           src={p.thumbnailUrl}
//                           alt={p.name}
//                           width={100}
//                           height={100}
//                           className="h-14 w-14 rounded-md object-cover"
//                         />
//                       ) : (
//                         <svg width="18" height="18" viewBox="0 0 24 24" className="opacity-70">
//                           <path
//                             d="M12 22s7-5.5 7-12a7 7 0 1 0-14 0c0 6.5 7 12 7 12z"
//                             stroke="currentColor"
//                             strokeWidth="1.4"
//                             fill="none"
//                           />
//                         </svg>
//                       )}
//                     </div>

//                     <div className="min-w-0 flex-1">
//                       <p className="text-sm font-medium text-gray-800 truncate">{p.name}</p>
//                       <p className="text-xs text-gray-500 truncate">
//                         {p.address ?? "주소 정보 없음"}
//                       </p>
//                       {p.category && (
//                         <span className="mt-1 inline-block rounded-full border px-2 py-0.5 text-[11px] text-gray-600">
//                           {p.category}
//                         </span>
//                       )}
//                     </div>

//                     {/* 우측 액션: 오늘/삭제 */}
//                     <div className="flex items-center gap-1.5">
//                       <button
//                         onClick={(e) => {
//                           e.stopPropagation();
//                           toggleToday(p.id);
//                         }}
//                         className={[
//                           "rounded-[8px] border px-2 py-1 text-[11px]",
//                           inTodayUI
//                             ? "bg-[#E8F3FF] border-[#008CFF] text-[#008CFF]"
//                             : "bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100",
//                         ].join(" ")}
//                         aria-pressed={inTodayUI}
//                         aria-label="오늘의 일정 후보 토글"
//                         title="오늘 일정 후보 표시/해제"
//                       >
//                         {inTodayUI ? "오늘 표시" : "오늘"}
//                       </button>

//                       {onRemove && (
//                         <button
//                           onClick={(e) => {
//                             e.stopPropagation();
//                             onRemove(p);
//                           }}
//                           className="rounded-[8px] border px-2 py-1 text-[11px] text-red-500 hover:bg-red-50 border-red-200"
//                           aria-label="위시리스트에서 삭제"
//                           title="삭제"
//                         >
//                           삭제
//                         </button>
//                       )}
//                     </div>
//                   </div>
//                 </li>
//               );
//             })}
//           </ul>
//         )}
//       </div>

//       {/* 하단 고정 CTA */}
//       <div className="sticky bottom-0 left-0 right-0 px-4 py-3 pb-[calc(env(safe-area-inset-bottom)+40px)]">
//         {tab === "base" ? (
//           <button
//             onClick={() => {
//               const selected = items.filter((p) => markedSet.has(p.id));
//               onAskAI?.(selected);
//             }}
//             disabled={baseCount === 0 || markedTodayIds.length === 0}
//             className="w-full h-10 rounded-[10px] bg-[#008CFF] text-white text-sm font-medium
//                     disabled:opacity-50 disabled:cursor-not-allowed
//                     hover:bg-[#008CFF]/90 focus:outline-none focus:ring-2 focus:ring-[#008CFF]/40"
//           >
//             AI 여행 플래너에게 도움받기
//           </button>
//         ) : (
//           <button
//             onClick={() => onCreateTodayNote?.(todayOnly)}
//             disabled={todayCount === 0}
//             className="w-full h-10 rounded-[10px] bg-[#008CFF] text-white text-sm font-medium
//                        disabled:opacity-50 disabled:cursor-not-allowed
//                        hover:bg-[#008CFF]/90 focus:outline-none focus:ring-2 focus:ring-[#008CFF]/40"
//           >
//             오늘의 트립노트 만들기
//           </button>
//         )}
//       </div>
//     </div>
//   );
// }


"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";

export type Place = {
  id: string;
  name: string;
  address?: string;
  category?: string;
  lat?: number;
  lng?: number;
  thumbnailUrl?: string;
};

type Props = {
  travelDate: string;             // "2025-12-27"
  items: Place[];                 // 위시리스트 전체
  todayItems?: Place[];           // 오늘 일정에 포함된 장소들 (백엔드용)
  onRemove?: (place: Place) => void | Promise<void>;
  onSelectPlace?: (p: Place) => void;  // 지도 포커싱
  onToggleToday?: (id: string, next: boolean) => void;

  // 하단 CTA 콜백
  onAskAI?: (items: Place[]) => void;             // AI 일정 짜기
  onCreateTodayNote?: (items: Place[]) => void;   // 오늘의 일정 탭에서 사용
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

  // ✅ 오늘 탭용 로컬 순서 상태
  const [todayList, setTodayList] = useState<Place[]>([]);

  // ✅ 백엔드에서 todayItems 바뀌면 초기화 (순서 유지는 프론트에서만)
  useEffect(() => {
    setTodayList(todayItems ?? []);
  }, [todayItems]);

  // ✅ "오늘" 버튼용 로컬 상태 (AI 후보용)
  const [markedTodayIds, setMarkedTodayIds] = useState<string[]>([]);
  const markedSet = useMemo(() => new Set(markedTodayIds), [markedTodayIds]);

  const baseCount = items.length;
  const todayCount = todayList.length;

  // 어떤 탭이냐에 따라 보여줄 리스트 선택
  const visibleItems = tab === "base" ? items : todayList;

  const dateLabel = useMemo(
    () => travelDate?.replaceAll("-", ".") ?? "",
    [travelDate]
  );

  function handleFocusPlace(p: Place) {
    setActiveId(p.id);
    onSelectPlace?.(p);
  }

  // 오늘 후보 토글 (UI 전용)
  function toggleToday(id: string) {
    setMarkedTodayIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
    onToggleToday?.(id, !markedTodayIds.includes(id));
  }

  // 🔀 드래그 앤 드롭 상태
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  function handleDragStart(index: number) {
    if (tab !== "today") return;
    setDragIndex(index);
  }

  function handleDragOver(e: React.DragEvent<HTMLLIElement>) {
    if (tab !== "today") return;
    e.preventDefault(); // drop 허용
  }

  function handleDrop(index: number) {
    if (tab !== "today") return;
    if (dragIndex === null || dragIndex === index) {
      setDragIndex(null);
      return;
    }
    setTodayList((prev) => reorder(prev, dragIndex, index));
    setDragIndex(null);
  }

  return (
    <div className="flex h-full min-h-0 flex-col pt-[64px]">
      {/* 상단: 작은 타이틀/날짜 */}
      <div className="px-4 pt-4 pb-2">
        <h2 className="text-sm font-semibold text-gray-800">위시리스트</h2>
        <p className="text-[11px] text-gray-500 mt-1">{dateLabel}</p>

        {/* 초소형 탭 */}
        <div className="mt-2 flex gap-1.5" role="tablist" aria-label="위시리스트 보기 전환">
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
            title="기본(전체 위시)"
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
            title="오늘의 일정"
          >
            오늘의 일정 <span className="ml-1 opacity-80">({todayCount})</span>
          </button>
        </div>
      </div>

      {/* 리스트 */}
      <div className="flex-1 overflow-y-auto px-4 pb-24">
        {visibleItems.length === 0 ? (
          <p className="text-sm text-gray-400 py-2">
            {tab === "base"
              ? "아직 저장된 장소가 없어요. 🔖"
              : "오늘의 일정에 담긴 장소가 없어요."}
          </p>
        ) : (
          <ul className="space-y-2">
            {visibleItems.map((p, index) => {
              const isActive = activeId === p.id;
              const inTodayUI = markedSet.has(p.id);
              const order = tab === "today" ? index + 1 : null;

              return (
                <li
                  key={p.id}
                  role="button"
                  tabIndex={0}
                  // 🔁 오늘 탭에서만 드래그 가능
                  draggable={tab === "today"}
                  onDragStart={() => handleDragStart(index)}
                  onDragOver={handleDragOver}
                  onDrop={() => handleDrop(index)}
                  onClick={() => handleFocusPlace(p)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      handleFocusPlace(p);
                    }
                  }}
                  className={[
                    "rounded-xl border bg-white p-3 shadow-sm transition",
                    isActive
                      ? "border-[#008CFF] ring-2 ring-[#008CFF]/20"
                      : "border-gray-200 hover:border-gray-300",
                    tab === "today" && dragIndex === index
                      ? "opacity-70"
                      : "",
                  ].join(" ")}
                >
                  <div className="flex items-start gap-3">
                    {/* 🔢 오늘의 일정 탭일 때만 순번 표시 */}
                    {order && (
                      <div className="mt-1">
                        <span className="inline-flex items-center justify-center w-5 h-5 text-[11px] font-semibold rounded-full border border-gray-300 text-gray-700">
                          {order}
                        </span>
                      </div>
                    )}

                    {/* 썸네일 or 폴백 */}
                    <div className="mt-1">
                      {p.thumbnailUrl ? (
                        <Image
                          src={p.thumbnailUrl}
                          alt={p.name}
                          width={100}
                          height={100}
                          className="h-14 w-14 rounded-md object-cover"
                        />
                      ) : (
                        <svg width="18" height="18" viewBox="0 0 24 24" className="opacity-70">
                          <path
                            d="M12 22s7-5.5 7-12a7 7 0 1 0-14 0c0 6.5 7 12 7 12z"
                            stroke="currentColor"
                            strokeWidth="1.4"
                            fill="none"
                          />
                        </svg>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-gray-800 truncate">{p.name}</p>
                      <p className="text-xs text-gray-500 truncate">
                        {p.address ?? "주소 정보 없음"}
                      </p>
                      {p.category && (
                        <span className="mt-1 inline-block rounded-full border px-2 py-0.5 text-[11px] text-gray-600">
                          {p.category}
                        </span>
                      )}
                    </div>

                    {/* 우측 액션 */}
                    <div className="flex items-center gap-1.5">
                      {/* 📌 기본 위시 탭에서만 '오늘' 토글/삭제 보여주기 */}
                      {tab === "base" && (
                        <>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleToday(p.id);
                            }}
                            className={[
                              "rounded-[8px] border px-2 py-1 text-[11px]",
                              inTodayUI
                                ? "bg-[#E8F3FF] border-[#008CFF] text-[#008CFF]"
                                : "bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100",
                            ].join(" ")}
                            aria-pressed={inTodayUI}
                            aria-label="오늘의 일정 후보 토글"
                            title="오늘 일정 후보 표시/해제"
                          >
                            {inTodayUI ? "오늘 표시" : "오늘"}
                          </button>

                          {onRemove && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onRemove(p);
                              }}
                              className="rounded-[8px] border px-2 py-1 text-[11px] text-red-500 hover:bg-red-50 border-red-200"
                              aria-label="위시리스트에서 삭제"
                              title="삭제"
                            >
                              삭제
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* 하단 고정 CTA */}
      <div className="sticky bottom-0 left-0 right-0 px-4 py-3 pb-[calc(env(safe-area-inset-bottom)+40px)]">
        {tab === "base" ? (
          <button
            onClick={() => {
              const selected = items.filter((p) => markedSet.has(p.id));
              onAskAI?.(selected);
            }}
            disabled={baseCount === 0 || markedTodayIds.length === 0}
            className="w-full h-10 rounded-[10px] bg-[#008CFF] text-white text-sm font-medium
                    disabled:opacity-50 disabled:cursor-not-allowed
                    hover:bg-[#008CFF]/90 focus:outline-none focus:ring-2 focus:ring-[#008CFF]/40"
          >
            AI 여행 플래너에게 도움받기
          </button>
        ) : (
          <button
            onClick={() => onCreateTodayNote?.(todayList)} // 🔥 현재 순서 그대로 전달
            disabled={todayCount === 0}
            className="w-full h-10 rounded-[10px] bg-[#008CFF] text-white text-sm font-medium
                       disabled:opacity-50 disabled:cursor-not-allowed
                       hover:bg-[#008CFF]/90 focus:outline-none focus:ring-2 focus:ring-[#008CFF]/40"
          >
            오늘의 트립노트 만들기
          </button>
        )}
      </div>
    </div>
  );
}
