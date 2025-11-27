import { useState } from "react";
import Image from "next/image";
import type { Place } from "@/app/trips/_types/place";

type Props = {
  onAIRecommend?: (q: string) => Promise<Place[]>;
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

export default function SearchAiTab({
  onAIRecommend,
  onSelectPlace,
  onAddToWishlist,
}: Props) {
  const [aiQ, setAiQ] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResults, setAiResults] = useState<Place[]>([]);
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

  async function runAI() {
    if (!aiQ.trim()) return;
    console.log("[AI] runAI:", aiQ);

    if (!onAIRecommend) {
      console.warn("[AI] onAIRecommend prop이 없습니다. 부모에서 내려주세요.");
      return;
    }

    setAiLoading(true);
    try {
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
    <>
      {/* AI 인풋 */}
      <div className="mt-3 px-4 pb-3">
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
      </div>

      {/* 결과 리스트 */}
      <div className="flex-1 overflow-y-auto px-4 pb-4">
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
      </div>
    </>
  );
}
