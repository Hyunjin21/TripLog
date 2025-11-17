// "use client";

// import { useCallback, useMemo, useRef } from "react";
// import { createPortal } from "react-dom";              // ✅ 포털
// import { usePanelStore } from "../_stores/usePanelStore";
// import DockPanel from "./DockPanel";
// import SearchPanel from "./SearchPanel";

// type Place = { id: string; name: string; address?: string; category?: string; lat?: number; lng?: number; };

// type LeftDockProps = {
//   tripId: string;
//   tripTitle: string;
//   date: string;
//   onSearchPlaces?: (q: string) => Promise<Place[]>;
//   onSelectPlace?: (p: Place) => void;
//   onAIRecommend?: (q: string) => Promise<Place[]>;
// };

// export default function LeftDock({
//   tripId, tripTitle, date, onSearchPlaces, onSelectPlace, onAIRecommend,
// }: LeftDockProps) {
//   const { panels, toggle } = usePanelStore();

//   // 폴백 검색
//   const abortRef = useRef<AbortController | null>(null);
//   const fetchSearch = useCallback(async (q: string): Promise<Place[]> => {
//     abortRef.current?.abort();
//     const ctrl = new AbortController();
//     abortRef.current = ctrl;
//     try {
//       const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`, { signal: ctrl.signal });
//       if (!res.ok) return [];
//       const data = (await res.json()) as any[];
//       return (data ?? []).map((d: any, i: number) => ({
//         id: d.id ?? d.place_id ?? String(i),
//         name: d.name ?? d.place_name ?? "이름 없음",
//         address: d.address ?? d.road_address_name ?? d.address_name,
//         category: d.category ?? d.category_name,
//         lat: typeof d.lat === "number" ? d.lat : parseFloat(d.y ?? d.lat ?? "NaN"),
//         lng: typeof d.lng === "number" ? d.lng : parseFloat(d.x ?? d.lng ?? "NaN"),
//       }));
//     } catch (e: any) {
//       if (e?.name === "AbortError") return [];
//       return [];
//     }
//   }, []);

//   const handleSearch = useMemo(() => onSearchPlaces ?? fetchSearch, [onSearchPlaces, fetchSearch]);

//   // ✅ 각 탭의 X 위치: 이전 패널들의 총 너비 + (본인 열림 시 자신의 너비)
//   const searchBaseX = 0;
//   const searchTabX = searchBaseX + (panels.search.open ? panels.search.width : 0);

//   const wishlistBaseX = (panels.search.open ? panels.search.width : 0);
//   const wishlistTabX = wishlistBaseX + (panels.wishlist.open ? panels.wishlist.width : 0);

//   // ✅ 항상-표시 탭 레일 (최상단, 모든 것 위)
//   const tabRail = (
//     <div className="fixed left-0 top-0 z-[10000] pointer-events-none">
//       <button
//         onClick={() => toggle("search")}
//         className="pointer-events-auto px-3 py-2 text-sm bg-white shadow border rounded-r"
//         style={{ position: "absolute", top: 64, transform: `translateX(${searchTabX}px)` }}
//         aria-label="검색 패널 토글"
//       >
//         검색
//       </button>
//       <button
//         onClick={() => toggle("wishlist")}
//         className="pointer-events-auto px-3 py-2 text-sm bg-white shadow border rounded-r"
//         style={{ position: "absolute", top: 308, transform: `translateX(${wishlistTabX}px)` }}
//         aria-label="위시 패널 토글"
//       >
//         위시
//       </button>
//     </div>
//   );

//   return (
//     <>
//       {/* 패널: 겹치지 않고 나란히 */}
//       <div className="fixed left-0 top-0 h-full z-40 pointer-events-none">
//         <div className="flex h-full min-h-0">
//           {panels.search.open && (
//             <DockPanel
//               side="left"
//               width={panels.search.width}
//               open
//               label="검색"
//               onToggle={() => toggle("search")}
//               embedded
//             >
//               <SearchPanel
//                 tripId={tripId}
//                 tripTitle={tripTitle}
//                 date={date}
//                 onSearchPlaces={handleSearch}
//                 onAIRecommend={onAIRecommend}
//                 onSelectPlace={onSelectPlace}
//               />
//             </DockPanel>
//           )}

//           {panels.wishlist.open && (
//             <DockPanel
//               side="left"
//               width={panels.wishlist.width}
//               open
//               label="위시"
//               onToggle={() => toggle("wishlist")}
//               embedded
//             >
//               <div className="h-full flex flex-col">
//                 <header className="px-4 py-3 border-b">
//                   <h3 className="text-sm font-medium text-gray-700">북마크</h3>
//                 </header>
//                 <div className="flex-1 overflow-y-auto px-4 py-3 text-sm text-gray-500">
//                   아직 저장된 장소가 없어요. 🔖<br />
//                   결과 리스트에서 <span className="font-medium text-gray-700">“추가”</span>를 눌러 위시에 담아보세요.
//                 </div>
//               </div>
//             </DockPanel>
//           )}
//         </div>
//       </div>

//       {/* ✅ “무조건 보이는” 탭을 최상단으로 포털 렌더 */}
//       {typeof document !== "undefined" && createPortal(tabRail, document.body)}
//     </>
//   );
// }


"use client";

import { useCallback, useMemo, useRef, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { usePanelStore } from "../_stores/usePanelStore";
import DockPanel from "./DockPanel";
import SearchPanel from "./SearchPanel";
import WishlistPanel from "./WishlistPanel";
import { getWishlistPlaces, addWishlistPlace } from "../_lib/wishlistApi";
import type { Place } from "@/app/trip/_types/place";

// type Place = { id: string; name: string; address?: string; category?: string; lat?: number; lng?: number };

type LeftDockProps = {
  tripId: string;
  tripTitle: string;
  date: string;
  onSearchPlaces?: (q: string) => Promise<Place[]>;
  onSelectPlace?: (p: Place) => void;
  onAIRecommend?: (q: string) => Promise<Place[]>;
};

export default function LeftDock({
  tripId,
  tripTitle,
  date,
  onSearchPlaces,
  onSelectPlace,
  onAIRecommend,
}: LeftDockProps) {
  // const { panels, toggle } = usePanelStore();
  // const [wishlistItems, setWishlistItems] = useState<Place[]>([]);

  // useEffect(() => {
  //   const tid = Number(tripId);
  //   if (!tid) return;

  //   getWishlistPlaces(tid)
  //     .then(setWishlistItems)
  //     .catch((e) => console.error("[wishlist fetch error]", e));
  // }, [tripId]);

  // // ✅ 삭제 함수
  // const removeFromWishlist = (id: string) => {
  //   setWishlistItems((prev) => prev.filter((item) => item.id !== id));
  // };

  // const addToWishlist = async (place: Place) => {
  //   const tid = Number(tripId);
  //   if (!tid) return;

  //   try {
  //     await addWishlistPlace(tid, place, {
  //       memo: "",        // 나중에 메모/AI여부 넣고 싶으면 여기서!
  //       isAi: false,
  //     });

  //     setWishlistItems((prev) => {
  //       if (prev.some((p) => p.id === place.id)) return prev; // 중복 방지
  //       return [...prev, place];
  //     });
  //   } catch (e) {
  //     console.error("[wishlist add error]", e);
  //     alert("위시리스트 추가에 실패했어요.");
  //   }
  // };

  // // 🔹 여기 추가: 클라이언트에서만 true가 되는 플래그
  // const [mounted, setMounted] = useState(false);

  // useEffect(() => {
  //   setMounted(true); // 클라이언트에서만 실행
  // }, []);

  const { panels, toggle } = usePanelStore();

// 1) 상태 훅들
const [wishlistItems, setWishlistItems] = useState<Place[]>([]);
const [mounted, setMounted] = useState(false);

// 2) 위시리스트 초기 로딩
useEffect(() => {
  const tid = Number(tripId);
  if (!tid) return;

  getWishlistPlaces(tid)
    .then(setWishlistItems)
    .catch((e) => console.error("[wishlist fetch error]", e));
}, [tripId]);

// 3) 클라이언트에서만 포털 렌더
useEffect(() => {
  setMounted(true);
}, []);

// 4) 위시리스트 삭제
const removeFromWishlist = (id: string) => {
  setWishlistItems((prev) => prev.filter((item) => item.id !== id));
};

// 5) 위시리스트 추가
// const addToWishlist = async (place: Place) => {
//   const tid = Number(tripId);
//   if (!tid) return;

//   try {
//     await addWishlistPlace(tid, place, {
//       memo: "",
//       isAi: false,
//     });

//     setWishlistItems((prev) => {
//       if (prev.some((p) => p.id === place.id)) return prev;
//       return [...prev, place];
//     });
//   } catch (e) {
//     console.error("[wishlist add error]", e);
//     alert("위시리스트 추가에 실패했어요.");
//   }
// };

const addToWishlist = async (place: Place) => {
  const tid = Number(tripId);
  if (!tid) return;

  try {
    const item = await addWishlistPlace(tid, place);

    setWishlistItems((prev) => {
      if (prev.some((p) => p.id === place.id)) return prev;
      return [...prev, place];
    });
  } catch (e) {
    alert("위시리스트 추가에 실패했어요!");
  }
};


  const abortRef = useRef<AbortController | null>(null);
  const fetchSearch = useCallback(async (q: string): Promise<Place[]> => {
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`, { signal: ctrl.signal });
      if (!res.ok) return [];
      const data = (await res.json()) as any[];
      return (data ?? []).map((d: any, i: number) => ({
        id: d.id ?? d.place_id ?? String(i),
        name: d.name ?? d.place_name ?? "이름 없음",
        address: d.address ?? d.road_address_name ?? d.address_name,
        category: d.category ?? d.category_name,
        lat: typeof d.lat === "number" ? d.lat : parseFloat(d.y ?? d.lat ?? "NaN"),
        lng: typeof d.lng === "number" ? d.lng : parseFloat(d.x ?? d.lng ?? "NaN"),
      }));
    } catch (e: any) {
      if (e?.name === "AbortError") return [];
      return [];
    }
  }, []);

  const handleSearch = useMemo(() => onSearchPlaces ?? fetchSearch, [onSearchPlaces, fetchSearch]);

  const searchBaseX = 0;
  const searchTabX = searchBaseX + (panels.search.open ? panels.search.width : 0);

  const wishlistBaseX = panels.search.open ? panels.search.width : 0;
  const wishlistTabX = wishlistBaseX + (panels.wishlist.open ? panels.wishlist.width : 0);

  const tabRail = (
    <div className="fixed left-0 top-0 z-[10000] pointer-events-none">
      <button
        onClick={() => toggle("search")}
        className="pointer-events-auto px-3 py-2 text-sm bg-white shadow border rounded-r"
        style={{ position: "absolute", top: 0, transform: `translateX(${searchTabX}px)` }}
        aria-label="검색 패널 토글"
      >
        검색
      </button>
      <button
        onClick={() => toggle("wishlist")}
        className="pointer-events-auto px-3 py-2 text-sm bg-white shadow border rounded-r"
        style={{ position: "absolute", top: 64, transform: `translateX(${wishlistTabX}px)` }}
        aria-label="위시 패널 토글"
      >
        위시
      </button>
    </div>
  );

  return (
    <>
      {/* 패널 영역 */}
      <div className="fixed left-0 top-0 h-full z-40 pointer-events-none">
        <div className="flex h-full min-h-0">
          {panels.search.open && (
            <DockPanel
              side="left"
              width={panels.search.width}
              open
              label="검색"
              onToggle={() => toggle("search")}
              embedded
            >
              <SearchPanel
                tripId={tripId}
                tripTitle={tripTitle}
                date={date}
                onSearchPlaces={handleSearch}
                onAIRecommend={onAIRecommend}
                onSelectPlace={onSelectPlace}
                onAddToWishlist={addToWishlist}
              />
            </DockPanel>
          )}

          {panels.wishlist.open && (
            <DockPanel
              side="left"
              width={panels.wishlist.width}
              open
              label="위시"
              onToggle={() => toggle("wishlist")}
              embedded
            >
              <WishlistPanel
                date={date}
                items={wishlistItems}
                onRemove={(id) => removeFromWishlist(id)}
              />
            </DockPanel>
          )}
        </div>
      </div>

      {/* 🔹 여기 변경: document 체크 대신 mounted && createPortal */}
      {mounted && createPortal(tabRail, document.body)}
    </>
  );
}
