import { useState } from "react";
import Image from "next/image";
import type { Place } from "@/app/trips/_types/place";

type Props = {
  onSearchPlaces: (q: string) => Promise<Place[]>;
  onSelectPlace?: (p: Place) => void;
  onAddToWishlist?: (p: Place) => void;
};

async function fetchThumbnail(placeName: string, addr?: string) {
  const q = `${placeName} ${addr ?? ""}`.trim();
  const res = await fetch(`/api/place-thumbnail?q=${encodeURIComponent(q)}`);
  if (!res.ok) return undefined;
  const data = await res.json();
  return (data?.thumbnailUrl as string | undefined) ?? undefined;
}

export default function SearchPlaceTab({
  onSearchPlaces,
  onSelectPlace,
  onAddToWishlist,
}: Props) {
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<Place[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);

  function handleFocusPlace(p: Place) {
    setActiveId(p.id);
    onSelectPlace?.(p);
  }

  function handleItemKeyDown(e: React.KeyboardEvent, p: Place) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleFocusPlace(p);
    }
  }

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

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    e.stopPropagation();
    runSearch();
  }

  return (
    <>
      {/* 검색 인풋 */}
      <div className="mt-3 px-4 pb-3">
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
      </div>

      {/* 결과 리스트 */}
      <div className="flex-1 overflow-y-auto px-4 pb-4">
        {loading && <p className="text-sm text-gray-500 py-2">검색 중…</p>}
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
      </div>
    </>
  );
}
