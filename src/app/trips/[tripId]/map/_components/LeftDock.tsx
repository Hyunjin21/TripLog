"use client";

import { useCallback, useMemo, useRef, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { usePanelStore } from "../_stores/usePanelStore";
import DockPanel from "./DockPanel";
import SearchPanel from "./SearchPanel";
import WishlistPanel from "./WishlistPanel";
import { getWishlistPlaces, addWishlistPlace, deleteWishlistItem } from "../_lib/wishlistApi";
import type { Place } from "@/app/trips/_types/place";

// type Place = { id: string; name: string; address?: string; category?: string; lat?: number; lng?: number };

type LeftDockProps = {
  tripId: string;
  tripTitle: string;
  date: string;
  onSearchPlaces?: (q: string) => Promise<Place[]>;
  onSelectPlace?: (p: Place) => void;
  onAIRecommend?: (q: string) => Promise<Place[]>;
  onAskAIFromWishlist?: (items: Place[]) => void;
};

export default function LeftDock({
  tripId,
  tripTitle,
  date,
  onSearchPlaces,
  onSelectPlace,
  onAIRecommend,
  onAskAIFromWishlist,
}: LeftDockProps) {

  const { panels, toggle } = usePanelStore();
  const [searchText, setSearchText] = useState("");
const [searchResults, setSearchResults] = useState<Place[]>([]);


// 1) 상태 훅들
const [wishlistItems, setWishlistItems] = useState<Place[]>([]);
const [mounted, setMounted] = useState(false);
const [aiCandidates, setAiCandidates] = useState<Place[]>([]);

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
const handleRemoveWishlist = async (place: Place) => {
  const tid = Number(tripId);
  if (!tid) return;

  // 1) 백엔드 삭제 시도 (wishlistItemId가 있을 때만)
  if (place.wishlistItemId != null) {
    try {
      await deleteWishlistItem(tid, place.wishlistItemId);
    } catch (e) {
      console.error("[wishlist delete failed]", e);
      alert("위시리스트 삭제에 실패했어요 😢");
      return;
    }
  }

  // 2) 프론트 상태에서 제거 (kakaoPlaceId 기준)
  setWishlistItems((prev) =>
    prev.filter(
      (item) =>
        item.id !== place.id && // kakaoPlaceId
        item.wishlistItemId !== place.wishlistItemId
    )
  );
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

  const alreadyExists = wishlistItems.some((p) => p.id === place.id);
  if (alreadyExists) {
    alert("이미 위시리스트에 추가된 장소예요 😊");
    return;
  }

   try {
    await addWishlistPlace(tid, place);

    // ✅ 2) 성공하면 로컬 상태에 추가
    setWishlistItems((prev) => [...prev, place]);
  } catch (e) {
    console.error("[wishlist add error]", e);
    alert("위시리스트 추가에 실패했어요 🥲");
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
const fetchAIRecommend = useCallback(
    async (location: string): Promise<Place[]> => {
      const tid = Number(tripId);
      if (!tid || !location.trim()) return [];

      const res = await fetch(`/api/trips/${tid}/ai/recommend-places`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          location, // 예: "부산"
          count: 6, // 몇 개 추천 받을지 (원하는 숫자로)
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
        // thumbnailUrl: 나중에 SearchPanel에서 fetchThumbnail로 붙임
      }));
    },
    [tripId]
  );

  // 🔹 props로 onSearchPlaces, onAIRecommend가 들어오면 우선 사용
  const handleSearch = useMemo(() => onSearchPlaces ?? fetchSearch, [onSearchPlaces, fetchSearch]);
  const handleAIRecommend = useMemo(
    () => onAIRecommend ?? fetchAIRecommend,
    [onAIRecommend, fetchAIRecommend]
  );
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
                onRemove={handleRemoveWishlist}
                // onAskAI={(places) => {
                //   // ✅ 토글된 장소들만 여기로 옴
                //   onAskAIFromWishlist?.(places);
                // }}
                onAskAI={onAskAIFromWishlist}
              />
            </DockPanel>
        </div>
      </div>

      {/* 🔹 여기 변경: document 체크 대신 mounted && createPortal */}
      {mounted && createPortal(tabRail, document.body)}
    </>
  );
}
