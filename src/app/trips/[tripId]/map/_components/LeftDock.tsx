// "use client";

// import { useCallback, useMemo, useRef, useEffect, useState } from "react";
// import { createPortal } from "react-dom";
// import { usePanelStore } from "../_stores/usePanelStore";
// import DockPanel from "./DockPanel";
// import SearchPanel from "./search/SearchPanel";
// import WishlistPanel from "./wishlist/WishlistPanel";
// import {
//   getWishlistPlaces,
//   addWishlistPlace,
//   deleteWishlistItem,
// } from "../_lib/wishlistApi";
// import type { Place } from "@/app/trips/_types/place";
// import AlertModal from "@/components/common/AlertModal";


// type LeftDockProps = {
//   tripId: string;
//   tripTitle: string;
//   travelDate: string; // 🔁 date → travelDate

//   /** 오늘의 일정에 이미 포함된 장소들 (부모가 내려줌) */
//   todayItems?: Place[];

//   onSearchPlaces?: (q: string) => Promise<Place[]>;
//   onSelectPlace?: (p: Place) => void;
//   onAIRecommend?: (q: string) => Promise<Place[]>;

//   /** 위시리스트에서 "AI 플래너에게 도움받기" 눌렀을 때 선택된 장소들 */
//   onAskAIFromWishlist?: (items: Place[]) => void;

//   /** 위시리스트 내용이 바뀔 때 부모에 알려줌 */
//   onWishlistChange?: (items: Place[]) => void;

//   /** 🔥 오늘의 트립노트 만들기 버튼 클릭 시 */
//   onCreateTodayNote?: (items: Place[]) => void;
// };

// export default function LeftDock({
//   tripId,
//   tripTitle,
//   travelDate,
//   todayItems = [],
//   onSearchPlaces,
//   onSelectPlace,
//   onAIRecommend,
//   onAskAIFromWishlist,
//   onWishlistChange,
//   onCreateTodayNote,   
// }: LeftDockProps) {
//   const { panels, toggle } = usePanelStore();

//   const [searchText, setSearchText] = useState("");
//   const [searchResults, setSearchResults] = useState<Place[]>([]);

//   // ✅ 위시리스트 상태만 이 컴포넌트가 관리
//   const [wishlistItems, setWishlistItems] = useState<Place[]>([]);
//   const [mounted, setMounted] = useState(false);
//   const [aiCandidates, setAiCandidates] = useState<Place[]>([]);

//   // ✅ 위시리스트 초기 로딩
//   useEffect(() => {
//     const tid = Number(tripId);
//     if (!tid) return;

//     getWishlistPlaces(tid)
//       .then((items) => {
//         setWishlistItems(items); // 부모 알림은 아래 useEffect에서 한 번에 처리
//       })
//       .catch((e) => console.error("[wishlist fetch error]", e));
//   }, [tripId]);

//   // ✅ 위시리스트가 바뀔 때마다 부모(MapShell)에 한 번만 알려주기
//   useEffect(() => {
//     onWishlistChange?.(wishlistItems);
//   }, [wishlistItems, onWishlistChange]);

//   // ✅ 클라이언트에서만 포털 렌더
//   useEffect(() => {
//     setMounted(true);
//   }, []);

//   // ✅ 위시리스트 삭제
//   const handleRemoveWishlist = async (place: Place) => {
//     const tid = Number(tripId);
//     if (!tid) return;

//     if (place.wishlistItemId == null) {
//       console.warn("[wishlist delete] place.wishlistItemId가 없어요:", place);
//       return;
//     }

//     try {
//       await deleteWishlistItem(tid, place.wishlistItemId);

//       const fresh = await getWishlistPlaces(tid);
//       setWishlistItems(fresh); // 부모 동기화는 useEffect가 처리
//     } catch (e) {
//       console.error("[wishlist delete failed]", e);
//       alert("위시리스트 삭제에 실패했어요 😢");
//     }
//   };

//   const addToWishlist = async (place: Place) => {
//   const tid = Number(tripId);
//   if (!tid) return;

//   const alreadyExists = wishlistItems.some((p) => p.id === place.id);
//   if (alreadyExists) {
//     alert("이미 위시리스트에 추가된 장소예요 😊");
//     return;
//   }

//   try {
//     await addWishlistPlace(tid, place);

//     // ✅ 추가 후에는 항상 백엔드 기준으로 새로 가져와서
//     //    wishlistItemId까지 포함된 최신 목록으로 덮어쓰기
//     const fresh = await getWishlistPlaces(tid);
//     setWishlistItems(fresh);
//   } catch (e) {
//     console.error("[wishlist add error]", e);
//     alert("위시리스트 추가에 실패했어요 🥲");
//   }
// };

//   // 🔍 검색
//   const abortRef = useRef<AbortController | null>(null);
//   const fetchSearch = useCallback(async (q: string): Promise<Place[]> => {
//     abortRef.current?.abort();
//     const ctrl = new AbortController();
//     abortRef.current = ctrl;
//     try {
//       const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`, {
//         signal: ctrl.signal,
//       });
//       if (!res.ok) return [];
//       const data = (await res.json()) as any[];
//       return (data ?? []).map((d: any, i: number) => ({
//         id: d.id ?? d.place_id ?? String(i),
//         name: d.name ?? d.place_name ?? "이름 없음",
//         address: d.address ?? d.road_address_name ?? d.address_name,
//         category: d.category ?? d.category_name,
//         lat:
//           typeof d.lat === "number"
//             ? d.lat
//             : parseFloat(d.y ?? d.lat ?? "NaN"),
//         lng:
//           typeof d.lng === "number"
//             ? d.lng
//             : parseFloat(d.x ?? d.lng ?? "NaN"),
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

//   // 🤖 AI 추천
//   const fetchAIRecommend = useCallback(
//     async (location: string): Promise<Place[]> => {
//       const tid = Number(tripId);
//       if (!tid || !location.trim()) return [];

//       const res = await fetch(`/api/trips/${tid}/ai/recommend-places`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           location,
//           count: 6,
//           // travelDate 필요하면 여기서 추가 가능
//           // travelDate,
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
//       }));
//     },
//     [tripId]
//   );

//   const handleSearch = useMemo(
//     () => onSearchPlaces ?? fetchSearch,
//     [onSearchPlaces, fetchSearch]
//   );
//   const handleAIRecommend = useMemo(
//     () => onAIRecommend ?? fetchAIRecommend,
//     [onAIRecommend, fetchAIRecommend]
//   );

//   // 🔹 패널 탭 위치 계산
//   const searchBaseX = 0;
//   const searchTabX =
//     searchBaseX + (panels.search.open ? panels.search.width : 0);

//   const wishlistBaseX = panels.search.open ? panels.search.width : 0;
//   const wishlistTabX =
//     wishlistBaseX + (panels.wishlist.open ? panels.wishlist.width : 0);

//   // const tabRail = (
//   //   <div className="fixed left-0 top-0 z-[10000] pointer-events-none">
//   //     <button
//   //       onClick={() => toggle("search")}
//   //       className="pointer-events-auto px-3 py-2 text-sm bg-white shadow border rounded-r"
//   //       style={{
//   //         position: "absolute",
//   //         top: 0,
//   //         transform: `translateX(${searchTabX}px)`,
//   //       }}
//   //       aria-label="검색 패널 토글"
//   //     >
//   //       검색
//   //     </button>
//   //     <button
//   //       onClick={() => toggle("wishlist")}
//   //       className="pointer-events-auto px-3 py-2 text-sm bg-white shadow border rounded-r"
//   //       style={{
//   //         position: "absolute",
//   //         top: 64,
//   //         transform: `translateX(${wishlistTabX}px)`,
//   //       }}
//   //       aria-label="위시 패널 토글"
//   //     >
//   //       위시
//   //     </button>
//   //   </div>
//   // );

//   const tabRail = (
//   <div className="fixed left-0 top-0 z-[10000] pointer-events-none">
//     <button
//       onClick={() => toggle("search")}
//       className="pointer-events-auto px-2 py-2 text-sm
//                  bg-[#008CFF] text-white           // 🔵 파란 배경 + 흰 글씨
//                  shadow-md
//                  border border-transparent
//                  rounded-r-md
//                  hover:bg-[#0077d6]
//                  transition-colors"
//       style={{
//         position: "absolute",
//         top: 0,
//         transform: `translateX(${searchTabX}px)`,
//       }}
//       aria-label="검색 패널 토글"
//     >
//       검색
//     </button>

//     <button
//       onClick={() => toggle("wishlist")}
//       className="pointer-events-auto px-2 py-2 text-sm
//                  bg-[#008CFF] text-white
//                  shadow-md
//                  border border-transparent
//                  rounded-r-md
//                  hover:bg-[#0077d6]
//                  transition-colors"
//       style={{
//         position: "absolute",
//         top: 64,
//         transform: `translateX(${wishlistTabX}px)`,
//       }}
//       aria-label="위시 패널 토글"
//     >
//       위시
//     </button>
//   </div>
// );


//   return (
//     <>
//       {/* 패널 영역 */}
//       <div className="fixed left-0 top-0 h-full z-40 pointer-events-none">
//         <div className="flex h-full min-h-0">
//           <DockPanel
//             side="left"
//             width={panels.search.width}
//             open={panels.search.open}
//             label="검색"
//             onToggle={() => toggle("search")}
//             embedded
//           >
//             <SearchPanel
//               tripId={tripId}
//               tripTitle={tripTitle}
//               travelDate={travelDate}
//               onSearchPlaces={handleSearch}
//               onAIRecommend={handleAIRecommend}
//               onSelectPlace={onSelectPlace}
//               onAddToWishlist={addToWishlist}
//             />
//           </DockPanel>

//           <DockPanel
//             side="left"
//             width={panels.wishlist.width}
//             open={panels.wishlist.open}
//             label="위시"
//             onToggle={() => toggle("wishlist")}
//             embedded
//           >
//             <WishlistPanel
//               travelDate={travelDate}
//               items={wishlistItems}
//               todayItems={todayItems}
//               onRemove={handleRemoveWishlist}
//               onSelectPlace={onSelectPlace}
//               onAskAI={(places) => {
//                 onAskAIFromWishlist?.(places);
//               }}
//               onCreateTodayNote={onCreateTodayNote}        // ✅ 여기 한 줄만 추가
//             />
//           </DockPanel>
//         </div>
//       </div>

//       {mounted && createPortal(tabRail, document.body)}
//     </>
//   );
// }


"use client";

import { useCallback, useMemo, useRef, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { usePanelStore } from "../_stores/usePanelStore";
import DockPanel from "./DockPanel";
import SearchPanel from "./search/SearchPanel";
import WishlistPanel from "./wishlist/WishlistPanel";
import {
  getWishlistPlaces,
  addWishlistPlace,
  deleteWishlistItem,
} from "../_lib/wishlistApi";
import type { Place } from "@/app/trips/_types/place";
<<<<<<< HEAD
import AlertModal from "@/components/common/MapAlertModal";
=======
import AlertModal from "@/components/common/AlertModal";
>>>>>>> 0fbd01e (✨ feat: 공통 모달 적용으로 UI 일관서 향상)

type LeftDockProps = {
  tripId: string;
  tripTitle: string;
  travelDate: string; // 🔁 date → travelDate

  /** 오늘의 일정에 이미 포함된 장소들 (부모가 내려줌) */
  todayItems?: Place[];

  onSearchPlaces?: (q: string) => Promise<Place[]>;
  onSelectPlace?: (p: Place) => void;
  onAIRecommend?: (q: string) => Promise<Place[]>;

  /** 위시리스트에서 "AI 플래너에게 도움받기" 눌렀을 때 선택된 장소들 */
  onAskAIFromWishlist?: (items: Place[]) => void;

  /** 위시리스트 내용이 바뀔 때 부모에 알려줌 */
  onWishlistChange?: (items: Place[]) => void;

  /** 🔥 오늘의 트립노트 만들기 버튼 클릭 시 */
  onCreateTodayNote?: (items: Place[]) => void;
};

export default function LeftDock({
  tripId,
  tripTitle,
  travelDate,
  todayItems = [],
  onSearchPlaces,
  onSelectPlace,
  onAIRecommend,
  onAskAIFromWishlist,
  onWishlistChange,
  onCreateTodayNote,
}: LeftDockProps) {
  const { panels, toggle } = usePanelStore();

  const [searchText, setSearchText] = useState("");
  const [searchResults, setSearchResults] = useState<Place[]>([]);

  // ✅ 위시리스트 상태
  const [wishlistItems, setWishlistItems] = useState<Place[]>([]);
  const [mounted, setMounted] = useState(false);
  const [aiCandidates, setAiCandidates] = useState<Place[]>([]);

  // ✅ "이미 담긴 장소" 모달 상태
  const [duplicateModalOpen, setDuplicateModalOpen] = useState(false);
  const [duplicatePlaceName, setDuplicatePlaceName] = useState<string | null>(
    null
  );

  // ✅ 위시리스트 초기 로딩
  useEffect(() => {
    const tid = Number(tripId);
    if (!tid) return;

    getWishlistPlaces(tid)
      .then((items) => {
        setWishlistItems(items); // 부모 알림은 아래 useEffect에서 한 번에 처리
      })
      .catch((e) => console.error("[wishlist fetch error]", e));
  }, [tripId]);

  // ✅ 위시리스트가 바뀔 때마다 부모(MapShell)에 한 번만 알려주기
  useEffect(() => {
    onWishlistChange?.(wishlistItems);
  }, [wishlistItems, onWishlistChange]);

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
      setWishlistItems(fresh); // 부모 동기화는 useEffect가 처리
    } catch (e) {
      console.error("[wishlist delete failed]", e);
      alert("위시리스트 삭제에 실패했어요 😢");
    }
  };

  const addToWishlist = async (place: Place) => {
    const tid = Number(tripId);
    if (!tid) return;

    const alreadyExists = wishlistItems.some((p) => p.id === place.id);
    if (alreadyExists) {
      // 🔔 기존 alert 대신 모달 오픈
      setDuplicatePlaceName(place.name);
      setDuplicateModalOpen(true);
      return;
    }

    try {
      await addWishlistPlace(tid, place);

      // ✅ 추가 후에는 항상 백엔드 기준으로 새로 가져와서
      //    wishlistItemId까지 포함된 최신 목록으로 덮어쓰기
      const fresh = await getWishlistPlaces(tid);
      setWishlistItems(fresh);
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
          // travelDate 필요하면 여기서 추가 가능
          // travelDate,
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
        className="pointer-events-auto px-2 py-2 text-sm
                   bg-[#008CFF] text-white
                   shadow-md
                   border border-transparent
                   rounded-r-md
                   hover:bg-[#0077d6]
                   transition-colors"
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
        className="pointer-events-auto px-2 py-2 text-sm
                   bg-[#008CFF] text-white
                   shadow-md
                   border border-transparent
                   rounded-r-md
                   hover:bg-[#0077d6]
                   transition-colors"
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
              travelDate={travelDate}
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
              travelDate={travelDate}
              items={wishlistItems}
              todayItems={todayItems}
              onRemove={handleRemoveWishlist}
              onSelectPlace={onSelectPlace}
              onAskAI={(places) => {
                onAskAIFromWishlist?.(places);
              }}
              onCreateTodayNote={onCreateTodayNote}
            />
          </DockPanel>
        </div>
      </div>

      {mounted && createPortal(tabRail, document.body)}

      {/* 🔔 이미 담긴 장소 알림 모달 */}
      {mounted && (
        <AlertModal
          open={duplicateModalOpen}
          type="alert"
          title="이미 담긴 장소예요"
          description={
            duplicatePlaceName
              ? `“${duplicatePlaceName}”는 이미 위시리스트에 있어요!`
              : "이미 위시리스트에 담긴 장소예요 😊"
          }
          onClose={() => {
            setDuplicateModalOpen(false);
            setDuplicatePlaceName(null);
          }}
        />
      )}
    </>
  );
}
