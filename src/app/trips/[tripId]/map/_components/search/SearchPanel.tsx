"use client";

import { useMemo, useState } from "react";
import type { Place } from "@/app/trips/_types/place";
import SearchPlaceTab from "./SearchPlaceTab";
import SearchAiTab from "./SearchAiTab";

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
  tripId,
  tripTitle,
  travelDate,
  onSearchPlaces,
  onAIRecommend,
  onSelectPlace,
  onAddToWishlist,
}: Props) {
  const [tab, setTab] = useState<"search" | "ai">("search");

  // 🔁 date → travelDate 사용
  const dateLabel = useMemo(
    () => travelDate.replaceAll("-", "."),
    [travelDate]
  );

  return (
    <div className="flex h-full min-h-0 flex-col pt-[64px]">
      {/* 상단: 여행 제목 / 날짜 */}
      <div className="px-4 pt-4 pb-2">
        <h2 className="text-base font-semibold text-gray-800">{tripTitle}</h2>
        <p className="text-xs text-gray-500 mt-1">{dateLabel}</p>
      </div>

      {/* 탭 버튼 */}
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

      {/* 탭 컨텐츠 */}
      {tab === "search" ? (
        <SearchPlaceTab
          onSearchPlaces={onSearchPlaces}
          onSelectPlace={onSelectPlace}
          onAddToWishlist={onAddToWishlist}
        />
      ) : (
        <SearchAiTab
          onAIRecommend={onAIRecommend}
          onSelectPlace={onSelectPlace}
          onAddToWishlist={onAddToWishlist}
        />
      )}
    </div>
  );
}
