"use client";

import Image from "next/image";
import type { Place } from "@/app/trips/_types/place";

type Props = {
  items: Place[];
  activeId: string | null;
  markedSet: Set<string>;
  onFocusPlace: (p: Place) => void;
  onToggleToday?: (id: string) => void;
  onRemove?: (p: Place) => void | Promise<void>;
  onAskAI?: (items: Place[]) => void;
};

export default function WishlistBaseTab({
  items,
  activeId,
  markedSet,
  onFocusPlace,
  onToggleToday,
  onRemove,
  onAskAI,
}: Props) {
  const baseCount = items.length;
  const markedCount = items.filter((p) => markedSet.has(p.id)).length;

  function handleAskAI() {
    if (!onAskAI) return;
    const selected = items.filter((p) => markedSet.has(p.id));
    if (!selected.length) return;
    onAskAI(selected);
  }

  return (
    <>
      <div className="flex-1 overflow-y-auto px-4 pb-24">
        {baseCount === 0 ? (
          <p className="text-sm text-gray-400 py-2">
            아직 저장된 장소가 없어요. 🔖
          </p>
        ) : (
          <ul className="space-y-2">
            {items.map((p) => {
              const isActive = activeId === p.id;
              const inTodayUI = markedSet.has(p.id);

              return (
                <li
                  key={p.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => onFocusPlace(p)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onFocusPlace(p);
                    }
                  }}
                  className={[
                    "rounded-xl border bg-white p-3 shadow-sm transition",
                    isActive
                      ? "border-[#20C417] ring-2 ring-[#20C417]/20"
                      : "border-gray-200 hover:border-[#20C417]/70",
                  ].join(" ")}
                >
                  <div className="flex items-start gap-3">
                    {/* 썸네일 */}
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

                    {/* 오른쪽 버튼들 */}
                    <div className="flex items-center gap-1.5">
                      {onToggleToday && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleToday(p.id);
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
                      )}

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
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* 하단 CTA */}
      <div className="sticky bottom-0 left-0 right-0 px-4 py-3 pb-[calc(env(safe-area-inset-bottom)+40px)]">
        <button
          onClick={handleAskAI}
          disabled={baseCount === 0 || markedCount === 0}
          className="w-full h-10 rounded-[10px] bg-[#008CFF] text-white text-sm font-medium
                    disabled:opacity-50 disabled:cursor-not-allowed
                    hover:bg-[#008CFF]/90 focus:outline-none focus:ring-2 focus:ring-[#008CFF]/40"
        >
          AI 여행 플래너에게 도움받기
        </button>
      </div>
    </>
  );
}
