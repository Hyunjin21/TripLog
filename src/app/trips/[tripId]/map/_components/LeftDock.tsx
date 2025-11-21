// "use client";

// import { useCallback, useMemo, useRef, useEffect, useState } from "react";
// import { createPortal } from "react-dom";
// import { usePanelStore } from "../_stores/usePanelStore";
// import DockPanel from "./DockPanel";
// import SearchPanel from "./SearchPanel";
// import WishlistPanel from "./WishlistPanel";
// import { getWishlistPlaces, addWishlistPlace, deleteWishlistItem } from "../_lib/wishlistApi";
// import { getTodaySchedules } from "../_lib/scheduleApi";
// import type { Place } from "@/app/trips/_types/place";

// // type Place = { id: string; name: string; address?: string; category?: string; lat?: number; lng?: number };

// type LeftDockProps = {
//   tripId: string;
//   tripTitle: string;
//   date: string;
//   onSearchPlaces?: (q: string) => Promise<Place[]>;
//   onSelectPlace?: (p: Place) => void;
//   onAIRecommend?: (q: string) => Promise<Place[]>;
//   onAskAIFromWishlist?: (items: Place[]) => void;
//   onWishlistChange?: (items: Place[]) => void;
// };

// export default function LeftDock({
//   tripId,
//   tripTitle,
//   date,
//   onSearchPlaces,
//   onSelectPlace,
//   onAIRecommend,
//   onAskAIFromWishlist,
//   onWishlistChange,    
// }: LeftDockProps) {

//   const { panels, toggle } = usePanelStore();
//   const [searchText, setSearchText] = useState("");
// const [searchResults, setSearchResults] = useState<Place[]>([]);
// const [todayItems, setTodayItems] = useState<Place[]>([]);

// // 1) 상태 훅들
// const [wishlistItems, setWishlistItems] = useState<Place[]>([]);
// const [mounted, setMounted] = useState(false);
// const [aiCandidates, setAiCandidates] = useState<Place[]>([]);

// // 2) 위시리스트 초기 로딩
// useEffect(() => {
//   const tid = Number(tripId);
//   if (!tid) return;

//   getWishlistPlaces(tid)
//     .then((items) => {
//       setWishlistItems(items);
//       onWishlistChange?.(items);          // 🔥 부모/지도에 동기화
//     })
    
//     .catch((e) => console.error("[wishlist fetch error]", e));
// }, [tripId, onWishlistChange]);
// useEffect(() => {
//   const tid = Number(tripId);
//   if (!tid) return;

//   getTodaySchedules(tid, date)
//     .then(setTodayItems)
//     .catch((e) => console.error("[today schedules fetch error]", e));
// }, [tripId, date]);
// // 3) 클라이언트에서만 포털 렌더
// useEffect(() => {
//   setMounted(true);
// }, []);

// // 4) 위시리스트 삭제
// // const handleRemoveWishlist = async (place: Place) => {
// //   const tid = Number(tripId);
// //   if (!tid) return;

// //   // 1) 백엔드 삭제 시도 (wishlistItemId가 있을 때만)
// //   if (place.wishlistItemId != null) {
// //     try {
// //       await deleteWishlistItem(tid, place.wishlistItemId);
// //     } catch (e) {
// //       console.error("[wishlist delete failed]", e);
// //       alert("위시리스트 삭제에 실패했어요 😢");
// //       return;
// //     }
// //   }

// //   // 2) 프론트 상태에서 제거 (kakaoPlaceId 기준)
// //   setWishlistItems((prev) => {
// //     const next = prev.filter(
// //       (item) =>
// //         item.id !== place.id &&
// //         item.wishlistItemId !== place.wishlistItemId
// //     );
// //     onWishlistChange?.(next);         // 🔥 삭제 후 상태도 알려주기
// //     return next;
// //   });
// // };
// const handleRemoveWishlist = async (place: Place) => {
//   const tid = Number(tripId);
//   if (!tid) return;

//   if (place.wishlistItemId == null) {
//     console.warn("[wishlist delete] place.wishlistItemId가 없어요:", place);
//     return;
//   }

//   try {
//     // 1) 백엔드에서 삭제
//     await deleteWishlistItem(tid, place.wishlistItemId);

//     // 2) 삭제 후, 백엔드 기준으로 다시 위시리스트 가져오기
//     const fresh = await getWishlistPlaces(tid);

//     // 3) 프론트 상태를 “진짜 DB 상태”로 덮어쓰기
//     setWishlistItems(fresh);
//     onWishlistChange?.(fresh);
//   } catch (e) {
//     console.error("[wishlist delete failed]", e);
//     alert("위시리스트 삭제에 실패했어요 😢");
//   }
// };



// const addToWishlist = async (place: Place) => {
//   const tid = Number(tripId);
//   if (!tid) return;

//   const alreadyExists = wishlistItems.some((p) => p.id === place.id);
//   if (alreadyExists) {
//     alert("이미 위시리스트에 추가된 장소예요 😊");
//     return;
//   }

//    try {
//     await addWishlistPlace(tid, place);

//     // ✅ 2) 성공하면 로컬 상태에 추가
//     setWishlistItems((prev) => {
//       const next = [...prev, place];
//       onWishlistChange?.(next);       // 🔥 추가 후 전체 목록 전달
//       return next;
//     });
//   } catch (e) {
//     console.error("[wishlist add error]", e);
//     alert("위시리스트 추가에 실패했어요 🥲");
//   }
// };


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

//   type BackendPlace = {
//     placeName: string;
//     reason: string;
//     category: string;
//     address: string;
//     roadAddress: string;
//     latitude: number;
//     longitude: number;
//     phone: string;
//     placeUrl: string;
//     externalPlaceId: string;
//   };
// const fetchAIRecommend = useCallback(
//     async (location: string): Promise<Place[]> => {
//       const tid = Number(tripId);
//       if (!tid || !location.trim()) return [];

//       const res = await fetch(`/api/trips/${tid}/ai/recommend-places`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           location, // 예: "부산"
//           count: 6, // 몇 개 추천 받을지 (원하는 숫자로)
//         }),
//       });

//       if (!res.ok) {
//         console.error("[AI recommend error]", await res.text());
//         return [];
//       }

//       const data: BackendPlace[] = await res.json();

//       return (data ?? []).map((p) => ({
//         id: p.externalPlaceId,
//         name: p.placeName,
//         address: p.address,
//         category: p.category,
//         lat: p.latitude,
//         lng: p.longitude,
//         // thumbnailUrl: 나중에 SearchPanel에서 fetchThumbnail로 붙임
//       }));
//     },
//     [tripId]
//   );

//   // 🔹 props로 onSearchPlaces, onAIRecommend가 들어오면 우선 사용
//   const handleSearch = useMemo(() => onSearchPlaces ?? fetchSearch, [onSearchPlaces, fetchSearch]);
//   const handleAIRecommend = useMemo(
//     () => onAIRecommend ?? fetchAIRecommend,
//     [onAIRecommend, fetchAIRecommend]
//   );
//   const searchBaseX = 0;
//   const searchTabX = searchBaseX + (panels.search.open ? panels.search.width : 0);

//   const wishlistBaseX = panels.search.open ? panels.search.width : 0;
//   const wishlistTabX = wishlistBaseX + (panels.wishlist.open ? panels.wishlist.width : 0);

//   const tabRail = (
//     <div className="fixed left-0 top-0 z-[10000] pointer-events-none">
//       <button
//         onClick={() => toggle("search")}
//         className="pointer-events-auto px-3 py-2 text-sm bg-white shadow border rounded-r"
//         style={{ position: "absolute", top: 0, transform: `translateX(${searchTabX}px)` }}
//         aria-label="검색 패널 토글"
//       >
//         검색
//       </button>
//       <button
//         onClick={() => toggle("wishlist")}
//         className="pointer-events-auto px-3 py-2 text-sm bg-white shadow border rounded-r"
//         style={{ position: "absolute", top: 64, transform: `translateX(${wishlistTabX}px)` }}
//         aria-label="위시 패널 토글"
//       >
//         위시
//       </button>
//     </div>
//   );

//   return (
//     <>
//       {/* 패널 영역 */}
//       <div className="fixed left-0 top-0 h-full z-40 pointer-events-none">
//         <div className="flex h-full min-h-0">

//             <DockPanel
//               side="left"
//               width={panels.search.width}
//               open={panels.search.open}
//               label="검색"
//               onToggle={() => toggle("search")}
//               embedded
//             >
//               <SearchPanel
//                 tripId={tripId}
//                 tripTitle={tripTitle}
//                 date={date}
//                 onSearchPlaces={handleSearch}
//                 onAIRecommend={handleAIRecommend}
//                 onSelectPlace={onSelectPlace}
//                 onAddToWishlist={addToWishlist}
//               />
//             </DockPanel>
        


//             <DockPanel
//               side="left"
//               width={panels.wishlist.width}
//               open={panels.wishlist.open}
//               label="위시"
//               onToggle={() => toggle("wishlist")}
//               embedded
//             >
//               <WishlistPanel
//                 date={date}
//                 items={wishlistItems}
//                 todayItems={todayItems}          // 백엔드용 오늘 일정 아이템들
//                 onRemove={handleRemoveWishlist}
//                 onSelectPlace={onSelectPlace}
//                 // onAskAI={(places) => {
//                 //   // ✅ 토글된 장소들만 여기로 옴
//                 //   onAskAIFromWishlist?.(places);
//                 // }}
//                 onAskAI={onAskAIFromWishlist}
//               />
//             </DockPanel>
//         </div>
//       </div>

//       {/* 🔹 여기 변경: document 체크 대신 mounted && createPortal */}
//       {mounted && createPortal(tabRail, document.body)}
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
import {
  getWishlistPlaces,
  addWishlistPlace,
  deleteWishlistItem,
} from "../_lib/wishlistApi";
import type { Place } from "@/app/trips/_types/place";

type LeftDockProps = {
  tripId: string;
  tripTitle: string;
  date: string;

  /** 오늘의 일정에 이미 포함된 장소들 (부모가 내려줌) */
  todayItems?: Place[];

  onSearchPlaces?: (q: string) => Promise<Place[]>;
  onSelectPlace?: (p: Place) => void;
  onAIRecommend?: (q: string) => Promise<Place[]>;

  /** 위시리스트에서 "AI 플래너에게 도움받기" 눌렀을 때 선택된 장소들 */
  onAskAIFromWishlist?: (items: Place[]) => void;

  /** 위시리스트 내용이 바뀔 때 부모에 알려줌 */
  onWishlistChange?: (items: Place[]) => void;
};

export default function LeftDock({
  tripId,
  tripTitle,
  date,
  todayItems = [],
  onSearchPlaces,
  onSelectPlace,
  onAIRecommend,
  onAskAIFromWishlist,
  onWishlistChange,
}: LeftDockProps) {
  const { panels, toggle } = usePanelStore();

  const [searchText, setSearchText] = useState("");
  const [searchResults, setSearchResults] = useState<Place[]>([]);

  // ✅ 위시리스트 상태만 이 컴포넌트가 관리
  const [wishlistItems, setWishlistItems] = useState<Place[]>([]);
  const [mounted, setMounted] = useState(false);
  const [aiCandidates, setAiCandidates] = useState<Place[]>([]);

  // ✅ 위시리스트 초기 로딩
  useEffect(() => {
    const tid = Number(tripId);
    if (!tid) return;

    getWishlistPlaces(tid)
      .then((items) => {
        setWishlistItems(items);
        onWishlistChange?.(items);
      })
      .catch((e) => console.error("[wishlist fetch error]", e));
  }, [tripId, onWishlistChange]);

  // ✅ 클라이언트에서만 포털 렌더
  useEffect(() => {
    setMounted(true);
  }, []);

  // ✅ 위시리스트 삭제
  const handleRemoveWishlist = async (place: Place) => {
    const tid = Number(tripId);
    if (!tid) return;

    if (place.wishlistItemId == null) {
      console.warn("[wishlist delete] place.wishlistItemId가 없어요:", place);
      return;
    }

    try {
      await deleteWishlistItem(tid, place.wishlistItemId);

      const fresh = await getWishlistPlaces(tid);
      setWishlistItems(fresh);
      onWishlistChange?.(fresh);
    } catch (e) {
      console.error("[wishlist delete failed]", e);
      alert("위시리스트 삭제에 실패했어요 😢");
    }
  };

  // ✅ 위시리스트 추가
  const addToWishlist = async (place: Place) => {
    const tid = Number(tripId);
    if (!tid) return;

    const alreadyExists = wishlistItems.some((p) => p.id === place.id);
    if (alreadyExists) {
      alert("이미 위시리스트에 추가된 장소예요 😊");
      return;
    }

    try {
      await addWishlistPlace(tid, place);

      setWishlistItems((prev) => {
        const next = [...prev, place];
        onWishlistChange?.(next);
        return next;
      });
    } catch (e) {
      console.error("[wishlist add error]", e);
      alert("위시리스트 추가에 실패했어요 🥲");
    }
  };

  // 🔍 검색
  const abortRef = useRef<AbortController | null>(null);
  const fetchSearch = useCallback(async (q: string): Promise<Place[]> => {
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`, {
        signal: ctrl.signal,
      });
      if (!res.ok) return [];
      const data = (await res.json()) as any[];
      return (data ?? []).map((d: any, i: number) => ({
        id: d.id ?? d.place_id ?? String(i),
        name: d.name ?? d.place_name ?? "이름 없음",
        address: d.address ?? d.road_address_name ?? d.address_name,
        category: d.category ?? d.category_name,
        lat:
          typeof d.lat === "number"
            ? d.lat
            : parseFloat(d.y ?? d.lat ?? "NaN"),
        lng:
          typeof d.lng === "number"
            ? d.lng
            : parseFloat(d.x ?? d.lng ?? "NaN"),
      }));
    } catch (e: any) {
      if (e?.name === "AbortError") return [];
      return [];
    }
  }, []);

  type BackendPlace = {
    placeName: string;
    reason: string;
    category: string;
    address: string;
    roadAddress: string;
    latitude: number;
    longitude: number;
    phone: string;
    placeUrl: string;
    externalPlaceId: string;
  };

  // 🤖 AI 추천
  const fetchAIRecommend = useCallback(
    async (location: string): Promise<Place[]> => {
      const tid = Number(tripId);
      if (!tid || !location.trim()) return [];

      const res = await fetch(`/api/trips/${tid}/ai/recommend-places`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          location,
          count: 6,
        }),
      });

      if (!res.ok) {
        console.error("[AI recommend error]", await res.text());
        return [];
      }

      const data: BackendPlace[] = await res.json();

      return (data ?? []).map((p) => ({
        id: p.externalPlaceId,
        name: p.placeName,
        address: p.address,
        category: p.category,
        lat: p.latitude,
        lng: p.longitude,
      }));
    },
    [tripId]
  );

  const handleSearch = useMemo(
    () => onSearchPlaces ?? fetchSearch,
    [onSearchPlaces, fetchSearch]
  );
  const handleAIRecommend = useMemo(
    () => onAIRecommend ?? fetchAIRecommend,
    [onAIRecommend, fetchAIRecommend]
  );

  // 🔹 패널 탭 위치 계산
  const searchBaseX = 0;
  const searchTabX =
    searchBaseX + (panels.search.open ? panels.search.width : 0);

  const wishlistBaseX = panels.search.open ? panels.search.width : 0;
  const wishlistTabX =
    wishlistBaseX + (panels.wishlist.open ? panels.wishlist.width : 0);

  const tabRail = (
    <div className="fixed left-0 top-0 z-[10000] pointer-events-none">
      <button
        onClick={() => toggle("search")}
        className="pointer-events-auto px-3 py-2 text-sm bg-white shadow border rounded-r"
        style={{
          position: "absolute",
          top: 0,
          transform: `translateX(${searchTabX}px)`,
        }}
        aria-label="검색 패널 토글"
      >
        검색
      </button>
      <button
        onClick={() => toggle("wishlist")}
        className="pointer-events-auto px-3 py-2 text-sm bg-white shadow border rounded-r"
        style={{
          position: "absolute",
          top: 64,
          transform: `translateX(${wishlistTabX}px)`,
        }}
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
          <DockPanel
            side="left"
            width={panels.search.width}
            open={panels.search.open}
            label="검색"
            onToggle={() => toggle("search")}
            embedded
          >
            <SearchPanel
              tripId={tripId}
              tripTitle={tripTitle}
              date={date}
              onSearchPlaces={handleSearch}
              onAIRecommend={handleAIRecommend}
              onSelectPlace={onSelectPlace}
              onAddToWishlist={addToWishlist}
            />
          </DockPanel>

          <DockPanel
            side="left"
            width={panels.wishlist.width}
            open={panels.wishlist.open}
            label="위시"
            onToggle={() => toggle("wishlist")}
            embedded
          >
            <WishlistPanel
              date={date}
              items={wishlistItems}
              todayItems={todayItems}
              onRemove={handleRemoveWishlist}
              onSelectPlace={onSelectPlace}
              onAskAI={(places) => {
                // ✅ 선택된 장소들을 부모(MapShell)로 올려보냄
                onAskAIFromWishlist?.(places);
              }}
            />
          </DockPanel>
        </div>
      </div>

      {mounted && createPortal(tabRail, document.body)}
    </>
  );
}
