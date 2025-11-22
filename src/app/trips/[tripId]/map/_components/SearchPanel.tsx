// "use client";

// import { useMemo, useState } from "react";
// import Image from "next/image";
// import type { Place } from "@/app/trips/_types/place"; 


// type Props = {
//   tripId: string;
//   tripTitle: string;
//   date: string;
//   onSearchPlaces: (q: string) => Promise<Place[]>;
//   onAIRecommend?: (q: string) => Promise<Place[]>;
//   onSelectPlace?: (p: Place) => void; // 지도에 마커 찍기 등
//   onAddToWishlist?: (p: Place) => void; // 위시리스트 추가
// };

// export default function SearchPanel({
//   tripTitle,
//   date,
//   onSearchPlaces,
//   onAIRecommend,
//   onSelectPlace,
//   onAddToWishlist,
// }: Props) {
//   const [tab, setTab] = useState<"search" | "ai">("search");

//   // 검색 탭 상태
//   const [q, setQ] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [results, setResults] = useState<Place[]>([]);

//   // AI 탭 상태
//   const [aiQ, setAiQ] = useState("");
//   const [aiLoading, setAiLoading] = useState(false);
//   const [aiResults, setAiResults] = useState<Place[]>([]);

//   const [activeId, setActiveId] = useState<string | null>(null);
//   function handleFocusPlace(p: Place) {
//   setActiveId(p.id);        // ✅ 파란 테두리 대상 갱신
//   onSelectPlace?.(p);       // ✅ MapShell → MapCanvas 포커싱/마커 등 수행
//     }


//     function handleItemKeyDown(e: React.KeyboardEvent, p: Place) {
//   if (e.key === "Enter" || e.key === " ") {
//     e.preventDefault();
//     handleFocusPlace(p);
//   }
// }



//   const dateLabel = useMemo(() => date.replaceAll("-", "."), [date]);

//   async function fetchThumbnail(placeName: string, addr?: string) {
//   const q = `${placeName} ${addr ?? ""}`.trim();
//   const res = await fetch(`/api/place-thumbnail?q=${encodeURIComponent(q)}`);
//   if (!res.ok) return undefined;
//   const data = await res.json();
//   return (data?.thumbnailUrl as string | undefined) ?? undefined;
// }

//   // ⭐ 공용 실행 함수(폼 submit/버튼/Enter 모두 여기로)
//   async function runSearch() {
//     if (!q.trim()) return;
//     console.log("[Search] runSearch:", q);
//     setLoading(true);
//     try {
//       const data =
//         (await onSearchPlaces?.(q)) ??
//         [
//           { id: "1", name: `${q} 카페`, address: "인천 중구", category: "카페" },
//           { id: "2", name: `${q} 맛집`, address: "인천 연수구", category: "맛집" },
//           { id: "3", name: `${q} 공원`, address: "인천 남동구", category: "관광지" },
//         ];

//     const withThumb = await Promise.all(
//         data.map(async (p) => {
//             const thumbnailUrl = await fetchThumbnail(p.name, p.address);
//             return { ...p, thumbnailUrl };
//         })
//     );
//       console.log("[Search] results:", withThumb);
//       setResults(withThumb);
//     } catch (err) {
//       console.error("[Search] error:", err);
//     } finally {
//       setLoading(false);
//     }
//   }

//   // ⭐ 기존 submit 핸들러는 공용 실행만 호출하도록
//   function handleSearchSubmit(e: React.FormEvent) {
//     e.preventDefault();
//     e.stopPropagation();
//     runSearch();
//   }

  
//   async function runAI() {
//   if (!aiQ.trim()) return;
//   console.log("[AI] runAI:", aiQ);
//   setAiLoading(true);
//   try {
//     if (!onAIRecommend) {
//       console.warn("[AI] onAIRecommend prop이 없습니다.");
//       return;
//     }

//     const data = await onAIRecommend(aiQ);   // ✅ 백엔드에서 온 데이터

//     const withThumb = await Promise.all(
//       data.map(async (p) => {
//         const thumbnailUrl = await fetchThumbnail(p.name, p.address);
//         return { ...p, thumbnailUrl };
//       })
//     );

//     console.log("[AI] results:", withThumb);
//     setAiResults(withThumb);
//   } catch (err) {
//     console.error("[AI] error:", err);
//   } finally {
//     setAiLoading(false);
//   }
// }

//   function handleAISubmit(e: React.FormEvent) {
//     e.preventDefault();
//     e.stopPropagation();
//     runAI();
//   }

//   return (
//     <div className="flex h-full min-h-0 flex-col pt-[64px]">
//       {/* 상단: 여행 제목 / 날짜 */}
//       <div className="px-4 pt-4 pb-2">
//         <h2 className="text-base font-semibold text-gray-800">{tripTitle}</h2>
//         <p className="text-xs text-gray-500 mt-1">{dateLabel}</p>
//       </div>

//       {/* 탭 */}
//       <div className="px-4 pt-2">
//         <div role="tablist" className="grid grid-cols-2 gap-2">
//           <button
//             role="tab"
//             aria-selected={tab === "search"}
//             onClick={() => setTab("search")}
//             className={`h-10 rounded-[10px] border text-sm transition
//               ${tab === "search" ? "bg-white border-gray-300 font-medium shadow-sm"
//                                   : "bg-gray-50 border-gray-200 hover:bg-gray-100"}`}
//           >
//             장소 검색
//           </button>
//           <button
//             role="tab"
//             aria-selected={tab === "ai"}
//             onClick={() => setTab("ai")}
//             className={`h-10 rounded-[10px] border text-sm transition
//               ${tab === "ai" ? "bg-white border-gray-300 font-medium shadow-sm"
//                               : "bg-gray-50 border-gray-200 hover:bg-gray-100"}`}
//           >
//             AI 장소 추천
//           </button>
//         </div>
//       </div>

//       {/* 탭 내용 */}
//       <div className="mt-3 px-4 pb-3">
//         {tab === "search" ? (
//           <form onSubmit={handleSearchSubmit} className="relative">
//             <input
//               value={q}
//               onChange={(e) => {
//                 console.log("[Search] typing:", e.currentTarget.value); // ⭐ 디버그
//                 setQ(e.currentTarget.value);
//               }}
//               onKeyDown={(e) => {
//                 if (e.key === "Enter") {
//                   e.preventDefault(); // ⭐ IME/중복 submit 방지
//                   runSearch();
//                 }
//               }}
//               placeholder="장소를 입력하세요 (예: 강남역)"
//               className="w-full rounded-[10px] border px-4 py-3 pr-12 text-sm outline-none
//                          focus:ring-2 focus:ring-[#008CFF] bg-white"
//             />
//             <button
//               type="button"                    // ⭐ submit 아님
//               onClick={runSearch}              // ⭐ 명시 클릭
//               disabled={!q.trim() || loading}
//               className="absolute right-2 top-1/2 -translate-y-1/2 p-2 disabled:opacity-40"
//               aria-label="검색"
//               title="검색"
//             >
//               <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
//                 <path d="M21 21l-4.2-4.2M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15z"
//                       stroke="currentColor" strokeWidth="1.6" />
//               </svg>
//             </button>
//           </form>
//         ) : (
//           <form onSubmit={handleAISubmit} className="relative">
//             <input
//               value={aiQ}
//               onChange={(e) => {
//                 console.log("[AI] typing:", e.currentTarget.value); // ⭐ 디버그
//                 setAiQ(e.currentTarget.value);
//               }}
//               onKeyDown={(e) => {
//                 if (e.key === "Enter") {
//                   e.preventDefault();
//                   runAI();
//                 }
//               }}
//               placeholder="지역/장소를 입력하면 AI가 추천해줘요"
//               className="w-full rounded-[10px] border px-4 py-3 pr-12 text-sm outline-none
//                          focus:ring-2 focus:ring-[#008CFF] bg-white"
//             />
//             <button
//               type="button"                    // ⭐
//               onClick={runAI}                  // ⭐
//               disabled={!aiQ.trim() || aiLoading}
//               className="absolute right-2 top-1/2 -translate-y-1/2 p-2 disabled:opacity-40"
//               aria-label="AI 추천"
//               title="AI 추천"
//             >
//               <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
//                 <path d="M13 3L4 14h6l-1 7 9-11h-6l1-7z"
//                       stroke="currentColor" strokeWidth="1.6" />
//               </svg>
//             </button>
//           </form>
//         )}
//       </div>

//       {/*결과 리스트: 스크롤 영역*/}
//       <div className="flex-1 overflow-y-auto px-4 pb-4">
//         {tab === "search" ? (
//           <>
//             {loading && <p className="text-sm text-gray-500 py-2">검색 중…</p>}
//             {!loading && results.length === 0 && (
//               <p className="text-sm text-gray-400 py-2">검색 결과가 여기에 표시됩니다</p>
//             )}
//             <ul className="space-y-2">
//               {results.map((p) => (
//                 <li 
//                     key={p.id} 
//                     role="button"
//                     tabIndex={0}
//                     onClick={() => handleFocusPlace(p)}
//                     onKeyDown={(e) => handleItemKeyDown(e, p)}
//                     className={[
//                         "rounded-xl border bg-white p-3 shadow-sm transition",
//                         activeId === p.id
//                         ? "border-[#008CFF] ring-2 ring-[#008CFF]/20" // ✅ 선택 하이라이트
//                         : "border-gray-200 hover:border-gray-300"
//                     ].join(" ")}
//                     >
//                   <div className="flex items-start gap-3">
//                     <div className="mt-1">
//                       {p.thumbnailUrl ? (
//                         <Image
//                         src={p.thumbnailUrl}
//                         alt={p.name}
//                         width={100}
//                         height={100}
//                         className="h-14 w-14 rounded-md object-cover"
//                         />
//                         ) : (
//                         // 폴백(기존 물방울)
//                         <svg width="18" height="18" viewBox="0 0 24 24" className="opacity-70">
//                         <path d="M12 22s7-5.5 7-12a7 7 0 1 0-14 0c0 6.5 7 12 7 12z"
//                                 stroke="currentColor" strokeWidth="1.4" fill="none"/>
//                         </svg>
//                        )}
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
//                     {/* 위시리스트 추가 버튼 */}
//                     <button
//                       onClick={(e) => {
//                         e.stopPropagation();           // ✅ 카드 클릭 이벤트 막기
//                         onAddToWishlist?.(p);
//                       }}
//                       className="rounded-[10px] border px-3 py-1.5 text-xs hover:bg-gray-50"
//                       aria-label="위시리스트에 추가"
//                     >
//                       추가
//                     </button>
//                   </div>
//                 </li>
//               ))}
//             </ul>
//           </>
//         ) : (
//           <>
//             {aiLoading && <p className="text-sm text-gray-500 py-2">추천 생성 중…</p>}
//             {!aiLoading && aiResults.length === 0 && (
//               <p className="text-sm text-gray-400 py-2">AI 추천 결과가 여기에 표시됩니다</p>
//             )}
//             <ul className="space-y-2">
//               {aiResults.map((p) => (
//                 <li key={p.id}
//                     role="button"
//                     tabIndex={0}
//                     onClick={() => handleFocusPlace(p)}
//                     onKeyDown={(e) => handleItemKeyDown(e, p)}
//                     className={[
//                         "rounded-xl border bg-white p-3 shadow-sm transition",
//                         activeId === p.id
//                         ? "border-[#008CFF] ring-2 ring-[#008CFF]/20"
//                         : "border-gray-200 hover:border-gray-300"
//                     ].join(" ")}
//                 >
//                   <div className="flex items-start gap-3">
//                     <div className="mt-1">
//                         {p.thumbnailUrl ? (
//                         <Image
//                         src={p.thumbnailUrl}
//                         alt={p.name}
//                         width={100}
//                         height={100}
//                         className="h-14 w-14 rounded-md object-cover"
//                         />
//                         ) : (
//                       <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
//                         <path d="M13 3L4 14h6l-1 7 9-11h-6l1-7z"
//                               stroke="currentColor" strokeWidth="1.4" />
//                       </svg>
//                           )}
//                     </div>
//                     <div className="min-w-0 flex-1">
//                       <p className="text-sm font-medium text-gray-800 truncate">{p.name}</p>
//                       <p className="text-xs text-gray-500 truncate">
//                         {p.address ?? "설명 없음"}
//                       </p>
//                       {p.category && (
//                         <span className="mt-1 inline-block rounded-full border px-2 py-0.5 text-[11px] text-gray-600">
//                           {p.category}
//                         </span>
//                       )}
//                     </div>
//                     <button
//                       onClick={(e) => {
//                             e.stopPropagation();
//                             onAddToWishlist?.(p);
//                         }}
//                         className="rounded-[10px] border px-3 py-1.5 text-xs hover:bg-gray-50"
//                     >
//                       추가
//                     </button>
//                   </div>
//                 </li>
//               ))}
//             </ul>
//           </>
//         )}
//       </div>
//     </div>
//   );
// }

"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import type { Place } from "@/app/trips/_types/place";

type Props = {
  tripId: string;
  tripTitle: string;
  travelDate: string; // 🔁 date → travelDate
  onSearchPlaces: (q: string) => Promise<Place[]>;
  onAIRecommend?: (q: string) => Promise<Place[]>;
  onSelectPlace?: (p: Place) => void; // 지도에 마커 찍기 등
  onAddToWishlist?: (p: Place) => void; // 위시리스트 추가
};

export default function SearchPanel({
  tripTitle,
  travelDate,        // 🔁 date → travelDate
  onSearchPlaces,
  onAIRecommend,
  onSelectPlace,
  onAddToWishlist,
}: Props) {
  const [tab, setTab] = useState<"search" | "ai">("search");

  // 검색 탭 상태
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<Place[]>([]);

  // AI 탭 상태
  const [aiQ, setAiQ] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResults, setAiResults] = useState<Place[]>([]);

  const [activeId, setActiveId] = useState<string | null>(null);

  function handleFocusPlace(p: Place) {
    setActiveId(p.id);        // ✅ 파란 테두리 대상 갱신
    onSelectPlace?.(p);       // ✅ MapShell → MapCanvas 포커싱/마커 등 수행
  }

  function handleItemKeyDown(e: React.KeyboardEvent, p: Place) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleFocusPlace(p);
    }
  }

  // 🔁 date → travelDate 사용
  const dateLabel = useMemo(
    () => travelDate.replaceAll("-", "."),
    [travelDate]
  );

  async function fetchThumbnail(placeName: string, addr?: string) {
    const q = `${placeName} ${addr ?? ""}`.trim();
    const res = await fetch(`/api/place-thumbnail?q=${encodeURIComponent(q)}`);
    if (!res.ok) return undefined;
    const data = await res.json();
    return (data?.thumbnailUrl as string | undefined) ?? undefined;
  }

  // ⭐ 공용 실행 함수(폼 submit/버튼/Enter 모두 여기로)
  async function runSearch() {
    if (!q.trim()) return;
    console.log("[Search] runSearch:", q);
    setLoading(true);
    try {
      const data =
        (await onSearchPlaces?.(q)) ??
        [
          { id: "1", name: `${q} 카페`, address: "인천 중구", category: "카페" },
          { id: "2", name: `${q} 맛집`, address: "인천 연수구", category: "맛집" },
          { id: "3", name: `${q} 공원`, address: "인천 남동구", category: "관광지" },
        ];

      const withThumb = await Promise.all(
        data.map(async (p) => {
          const thumbnailUrl = await fetchThumbnail(p.name, p.address);
          return { ...p, thumbnailUrl };
        })
      );
      console.log("[Search] results:", withThumb);
      setResults(withThumb);
    } catch (err) {
      console.error("[Search] error:", err);
    } finally {
      setLoading(false);
    }
  }

  // ⭐ 기존 submit 핸들러는 공용 실행만 호출하도록
  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    e.stopPropagation();
    runSearch();
  }

  async function runAI() {
    if (!aiQ.trim()) return;
    console.log("[AI] runAI:", aiQ);
    setAiLoading(true);
    try {
      if (!onAIRecommend) {
        console.warn("[AI] onAIRecommend prop이 없습니다.");
        return;
      }

      const data = await onAIRecommend(aiQ);

      const withThumb = await Promise.all(
        data.map(async (p) => {
          const thumbnailUrl = await fetchThumbnail(p.name, p.address);
          return { ...p, thumbnailUrl };
        })
      );

      console.log("[AI] results:", withThumb);
      setAiResults(withThumb);
    } catch (err) {
      console.error("[AI] error:", err);
    } finally {
      setAiLoading(false);
    }
  }

  function handleAISubmit(e: React.FormEvent) {
    e.preventDefault();
    e.stopPropagation();
    runAI();
  }

  return (
    <div className="flex h-full min-h-0 flex-col pt-[64px]">
      {/* 상단: 여행 제목 / 날짜 */}
      <div className="px-4 pt-4 pb-2">
        <h2 className="text-base font-semibold text-gray-800">{tripTitle}</h2>
        <p className="text-xs text-gray-500 mt-1">{dateLabel}</p>
      </div>

      {/* 탭 */}
      <div className="px-4 pt-2">
        <div role="tablist" className="grid grid-cols-2 gap-2">
          <button
            role="tab"
            aria-selected={tab === "search"}
            onClick={() => setTab("search")}
            className={`h-10 rounded-[10px] border text-sm transition
              ${
                tab === "search"
                  ? "bg-white border-gray-300 font-medium shadow-sm"
                  : "bg-gray-50 border-gray-200 hover:bg-gray-100"
              }`}
          >
            장소 검색
          </button>
          <button
            role="tab"
            aria-selected={tab === "ai"}
            onClick={() => setTab("ai")}
            className={`h-10 rounded-[10px] border text-sm transition
              ${
                tab === "ai"
                  ? "bg-white border-gray-300 font-medium shadow-sm"
                  : "bg-gray-50 border-gray-200 hover:bg-gray-100"
              }`}
          >
            AI 장소 추천
          </button>
        </div>
      </div>

      {/* 탭 내용 */}
      <div className="mt-3 px-4 pb-3">
        {tab === "search" ? (
          <form onSubmit={handleSearchSubmit} className="relative">
            <input
              value={q}
              onChange={(e) => {
                console.log("[Search] typing:", e.currentTarget.value);
                setQ(e.currentTarget.value);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  runSearch();
                }
              }}
              placeholder="장소를 입력하세요 (예: 강남역)"
              className="w-full rounded-[10px] border px-4 py-3 pr-12 text-sm outline-none
                         focus:ring-2 focus:ring-[#008CFF] bg-white"
            />
            <button
              type="button"
              onClick={runSearch}
              disabled={!q.trim() || loading}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-2 disabled:opacity-40"
              aria-label="검색"
              title="검색"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path
                  d="M21 21l-4.2-4.2M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15z"
                  stroke="currentColor"
                  strokeWidth="1.6"
                />
              </svg>
            </button>
          </form>
        ) : (
          <form onSubmit={handleAISubmit} className="relative">
            <input
              value={aiQ}
              onChange={(e) => {
                console.log("[AI] typing:", e.currentTarget.value);
                setAiQ(e.currentTarget.value);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  runAI();
                }
              }}
              placeholder="지역/장소를 입력하면 AI가 추천해줘요"
              className="w-full rounded-[10px] border px-4 py-3 pr-12 text-sm outline-none
                         focus:ring-2 focus:ring-[#008CFF] bg-white"
            />
            <button
              type="button"
              onClick={runAI}
              disabled={!aiQ.trim() || aiLoading}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-2 disabled:opacity-40"
              aria-label="AI 추천"
              title="AI 추천"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path
                  d="M13 3L4 14h6l-1 7 9-11h-6l1-7z"
                  stroke="currentColor"
                  strokeWidth="1.6"
                />
              </svg>
            </button>
          </form>
        )}
      </div>

      {/* 결과 리스트 */}
      <div className="flex-1 overflow-y-auto px-4 pb-4">
        {tab === "search" ? (
          <>
            {loading && (
              <p className="text-sm text-gray-500 py-2">검색 중…</p>
            )}
            {!loading && results.length === 0 && (
              <p className="text-sm text-gray-400 py-2">
                검색 결과가 여기에 표시됩니다
              </p>
            )}
            <ul className="space-y-2">
              {results.map((p) => (
                <li
                  key={p.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => handleFocusPlace(p)}
                  onKeyDown={(e) => handleItemKeyDown(e, p)}
                  className={[
                    "rounded-xl border bg-white p-3 shadow-sm transition",
                    activeId === p.id
                      ? "border-[#008CFF] ring-2 ring-[#008CFF]/20"
                      : "border-gray-200 hover:border-gray-300",
                  ].join(" ")}
                >
                  <div className="flex items-start gap-3">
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
                        <svg
                          width="18"
                          height="18"
                          viewBox="0 0 24 24"
                          className="opacity-70"
                        >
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
                      <p className="text-sm font-medium text-gray-800 truncate">
                        {p.name}
                      </p>
                      <p className="text-xs text-gray-500 truncate">
                        {p.address ?? "주소 정보 없음"}
                      </p>
                      {p.category && (
                        <span className="mt-1 inline-block rounded-full border px-2 py-0.5 text-[11px] text-gray-600">
                          {p.category}
                        </span>
                      )}
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onAddToWishlist?.(p);
                      }}
                      className="rounded-[10px] border px-3 py-1.5 text-xs hover:bg-gray-50"
                      aria-label="위시리스트에 추가"
                    >
                      추가
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <>
            {aiLoading && (
              <p className="text-sm text-gray-500 py-2">추천 생성 중…</p>
            )}
            {!aiLoading && aiResults.length === 0 && (
              <p className="text-sm text-gray-400 py-2">
                AI 추천 결과가 여기에 표시됩니다
              </p>
            )}
            <ul className="space-y-2">
              {aiResults.map((p) => (
                <li
                  key={p.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => handleFocusPlace(p)}
                  onKeyDown={(e) => handleItemKeyDown(e, p)}
                  className={[
                    "rounded-xl border bg-white p-3 shadow-sm transition",
                    activeId === p.id
                      ? "border-[#008CFF] ring-2 ring-[#008CFF]/20"
                      : "border-gray-200 hover:border-gray-300",
                  ].join(" ")}
                >
                  <div className="flex items-start gap-3">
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
                        <svg
                          width="18"
                          height="18"
                          viewBox="0 0 24 24"
                          fill="none"
                        >
                          <path
                            d="M13 3L4 14h6l-1 7 9-11h-6l1-7z"
                            stroke="currentColor"
                            strokeWidth="1.4"
                          />
                        </svg>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-gray-800 truncate">
                        {p.name}
                      </p>
                      <p className="text-xs text-gray-500 truncate">
                        {p.address ?? "설명 없음"}
                      </p>
                      {p.category && (
                        <span className="mt-1 inline-block rounded-full border px-2 py-0.5 text-[11px] text-gray-600">
                          {p.category}
                        </span>
                      )}
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onAddToWishlist?.(p);
                      }}
                      className="rounded-[10px] border px-3 py-1.5 text-xs hover:bg-gray-50"
                    >
                      추가
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
