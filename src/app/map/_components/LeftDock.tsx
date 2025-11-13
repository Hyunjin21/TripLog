"use client";

import { useCallback, useMemo, useRef } from "react";
import { usePanelStore } from "../_stores/usePanelStore";
import DockPanel from "./DockPanel";
import SearchPanel from "./SearchPanel";

/** SearchPanel과 공유할 타입(필요시 별도 파일로 분리해도 OK) */
type Place = {
  id: string;
  name: string;
  address?: string;
  category?: string;
  lat?: number;
  lng?: number;
};

type LeftDockProps = {
  /** 상단 타이틀/기간 표기 */
  tripTitle: string;
  startDate: string;
  endDate: string;

  /** MapShell에서 내려주는 검색/선택 콜백(권장) */
  onSearchPlaces?: (q: string) => Promise<Place[]>;
  onSelectPlace?: (p: Place) => void;
  onAIRecommend?: (q: string) => Promise<Place[]>;
};

export default function LeftDock({
  tripTitle,
  startDate,
  endDate,
  onSearchPlaces,
  onSelectPlace,
  onAIRecommend,
}: LeftDockProps) {
  const { panels, toggle } = usePanelStore();

  /**
   * ---- 폴백 검색: /api/search?q= ----
   * - SearchPanel에 onSearchPlaces가 안 내려오면 자동 사용
   * - 디바운스/중복요청 취소(AbortController) 포함
   */
  const abortRef = useRef<AbortController | null>(null);
  const fetchSearch = useCallback(async (q: string): Promise<Place[]> => {
    // 이전 요청 취소
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;

    const url = `/api/search?q=${encodeURIComponent(q)}`;
    try {
      const res = await fetch(url, { signal: ctrl.signal });
      if (!res.ok) {
        console.warn("[LeftDock] /api/search bad status:", res.status);
        return [];
      }
      const data = (await res.json()) as Place[] | any[];
      // 최소 형태 보정
      return (data ?? []).map((d: any, i: number) => ({
        id: d.id ?? d.place_id ?? String(i),
        name: d.name ?? d.place_name ?? "이름 없음",
        address: d.address ?? d.road_address_name ?? d.address_name,
        category: d.category ?? d.category_name,
        lat: typeof d.lat === "number" ? d.lat : parseFloat(d.y ?? d.lat ?? "NaN"),
        lng: typeof d.lng === "number" ? d.lng : parseFloat(d.x ?? d.lng ?? "NaN"),
      })) as Place[];
    } catch (e: any) {
      if (e?.name === "AbortError") {
        // 사용자가 빠르게 다시 입력 → 정상 취소
        return [];
      }
      console.error("[LeftDock] /api/search error:", e);
      return [];
    }
  }, []);

  // SearchPanel에 넘길 실제 onSearch 핸들(우선순위: 상위에서 내려온 콜백 → 폴백 fetch)
  const handleSearch = useMemo(
    () => onSearchPlaces ?? fetchSearch,
    [onSearchPlaces, fetchSearch]
  );

  return (
    <>
    <div className="z-10 pointer-events-auto">
      {/* 검색 패널 */}
      <DockPanel
        side="left"
        tabTop={64}
        width={panels.search.width}
        open={panels.search.open}
        label="검색"
        onToggle={() => toggle("search")}
      >
        <SearchPanel
          tripTitle={tripTitle}
          startDate={startDate}
          endDate={endDate}
          onSearchPlaces={handleSearch}
          onAIRecommend={onAIRecommend}
          onSelectPlace={onSelectPlace}
        />
      </DockPanel>
      </div>

        <div className="z-10 pointer-events-auto">
      {/* 위시리스트/북마크 패널 (북마크 아이콘 느낌으로 확장 가능) */}
      <DockPanel
        side="left"
        tabTop={308}
        width={panels.wishlist.width}
        open={panels.wishlist.open}
        label="위시"
        onToggle={() => toggle("wishlist")}
      >
        {/* TODO: 위시리스트 리스트업/정렬/삭제/지도이동 연동 */}
        <div className="h-full flex flex-col">
          <header className="px-4 py-3 border-b">
            <h3 className="text-sm font-medium text-gray-700">북마크</h3>
          </header>
          <div className="flex-1 overflow-y-auto px-4 py-3 text-sm text-gray-500">
            아직 저장된 장소가 없어요. 🔖<br />
            결과 리스트에서 <span className="font-medium text-gray-700">“추가”</span>를 눌러
            위시에 담아보세요.
          </div>
        </div>
      </DockPanel>
      </div>
    </>
  );
}
