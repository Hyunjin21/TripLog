"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";

export type Place = {
  id: string;
  name: string;
  address?: string;
  category?: string;
  lat?: number;
  lng?: number;
  thumbnailUrl?: string;
};

type Props = {
  date: string;                 // "2025-12-27"
  items: Place[];               // 위시리스트 전체
  todayIds?: string[];          // 오늘 일정에 포함된 id 목록(옵션: 컨트롤드)
  onToggleToday?: (id: string, next: boolean) => void;
  onRemove?: (id: string) => void;
  onSelectPlace?: (p: Place) => void;  // 지도 포커싱

  // ✅ 추가: 하단 CTA 콜백
  onAskAI?: (items: Place[]) => void;             // 기본 탭
  onCreateTodayNote?: (items: Place[]) => void;   // 오늘의 일정 탭
};

export default function WishlistPanel({
  date,
  items,
  todayIds,
  onToggleToday,
  onRemove,
  onSelectPlace,
  onAskAI,
  onCreateTodayNote,
}: Props) {
  const [tab, setTab] = useState<"base" | "today">("base");
  const [activeId, setActiveId] = useState<string | null>(null);

  // 언컨트롤드 지원용 내부 상태
  const [innerTodayIds, setInnerTodayIds] = useState<string[]>([]);
  const controlled = Array.isArray(todayIds);
  const todaySet = useMemo(
    () => new Set(controlled ? todayIds! : innerTodayIds),
    [controlled, todayIds, innerTodayIds]
  );

  const dateLabel = useMemo(() => date?.replaceAll("-", ".") ?? "", [date]);

  const baseCount = items.length;
  const todayOnly = items.filter((p) => todaySet.has(p.id));
  const todayCount = todayOnly.length;

  const visibleItems = tab === "base" ? items : todayOnly;

  function handleFocusPlace(p: Place) {
    setActiveId(p.id);
    onSelectPlace?.(p);
  }

  function toggleToday(id: string) {
    const next = !todaySet.has(id);

    // 컨트롤드면 콜백만 호출
    if (controlled) {
      onToggleToday?.(id, next);
      return;
    }
    // 언컨트롤드면 내부 상태 변경 + 콜백
    setInnerTodayIds((prev) =>
      next ? [...new Set([...prev, id])] : prev.filter((x) => x !== id)
    );
    onToggleToday?.(id, next);
  }

  return (
    <div className="flex h-full min-h-0 flex-col pt-[64px]">
      {/* 상단: 작은 타이틀/날짜 */}
      <div className="px-4 pt-4 pb-2">
        <h2 className="text-sm font-semibold text-gray-800">위시리스트</h2>
        <p className="text-[11px] text-gray-500 mt-1">{dateLabel}</p>

        {/* 초소형 탭 */}
        <div className="mt-2 flex gap-1.5" role="tablist" aria-label="위시리스트 보기 전환">
          <button
            role="tab"
            aria-selected={tab === "base"}
            onClick={() => setTab("base")}
            className={[
              "inline-flex items-center rounded-[8px] border text-[11px] px-2 py-1 transition",
              tab === "base"
                ? "bg-[#008CFF] border-[#008CFF] text-white shadow-sm"
                : "bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100",
            ].join(" ")}
            title="기본(전체 위시)"
          >
            기본 <span className="ml-1 opacity-80">({baseCount})</span>
          </button>

          <button
            role="tab"
            aria-selected={tab === "today"}
            onClick={() => setTab("today")}
            className={[
              "inline-flex items-center rounded-[8px] border text-[11px] px-2 py-1 transition",
              tab === "today"
                ? "bg-[#008CFF] border-[#008CFF] text-white shadow-sm"
                : "bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100",
            ].join(" ")}
            title="오늘의 일정"
          >
            오늘의 일정 <span className="ml-1 opacity-80">({todayCount})</span>
          </button>
        </div>
      </div>

      {/* 리스트: 하단 버튼과 겹치지 않도록 pb-24 확보 */}
      <div className="flex-1 overflow-y-auto px-4 pb-24">
        {visibleItems.length === 0 ? (
          <p className="text-sm text-gray-400 py-2">
            {tab === "base"
              ? "아직 저장된 장소가 없어요. 🔖"
              : "오늘의 일정에 담긴 장소가 없어요."}
          </p>
        ) : (
          <ul className="space-y-2">
            {visibleItems.map((p) => {
              const isActive = activeId === p.id;
              const inToday = todaySet.has(p.id);
              return (
                <li
                  key={p.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => handleFocusPlace(p)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      handleFocusPlace(p);
                    }
                  }}
                  className={[
                    "rounded-xl border bg-white p-3 shadow-sm transition",
                    isActive
                      ? "border-[#008CFF] ring-2 ring-[#008CFF]/20"
                      : "border-gray-200 hover:border-gray-300",
                  ].join(" ")}
                >
                  <div className="flex items-start gap-3">
                    {/* 썸네일 or 폴백 */}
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
                        <svg width="18" height="18" viewBox="0 0 24 24" className="opacity-70">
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
                      <p className="text-sm font-medium text-gray-800 truncate">{p.name}</p>
                      <p className="text-xs text-gray-500 truncate">
                        {p.address ?? "주소 정보 없음"}
                      </p>
                      {p.category && (
                        <span className="mt-1 inline-block rounded-full border px-2 py-0.5 text-[11px] text-gray-600">
                          {p.category}
                        </span>
                      )}
                    </div>

                    {/* 우측 액션: 오늘/삭제 */}
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleToday(p.id);
                        }}
                        className={[
                          "rounded-[8px] border px-2 py-1 text-[11px]",
                          inToday
                            ? "bg-[#E8F3FF] border-[#008CFF] text-[#008CFF]"
                            : "bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100",
                        ].join(" ")}
                        aria-pressed={inToday}
                        aria-label="오늘의 일정 토글"
                        title="오늘의 일정에 담기/빼기"
                      >
                        {inToday ? "오늘 포함" : "오늘"}
                      </button>

                      {onRemove && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onRemove(p.id);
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

      {/* ✅ 하단 고정 CTA */}
      <div className="sticky bottom-0 left-0 right-0 px-4 py-3 pb-[calc(env(safe-area-inset-bottom)+40px)]">
        {tab === "base" ? (
          <button
            onClick={() => onAskAI?.(items)}
            disabled={baseCount === 0}
            className="w-full h-10 rounded-[10px] bg-[#008CFF] text-white text-sm font-medium
                       disabled:opacity-50 disabled:cursor-not-allowed
                       hover:bg-[#008CFF]/90 focus:outline-none focus:ring-2 focus:ring-[#008CFF]/40"
          >
            AI 여행 플래너에게 도움받기
          </button>
        ) : (
          <button
            onClick={() => onCreateTodayNote?.(todayOnly)}
            disabled={todayCount === 0}
            className="w-full h-10 rounded-[10px] bg-[#008CFF] text-white text-sm font-medium
                       disabled:opacity-50 disabled:cursor-not-allowed
                       hover:bg-[#008CFF]/90 focus:outline-none focus:ring-2 focus:ring-[#008CFF]/40"
          >
            오늘의 트립노트 만들기
          </button>
        )}
      </div>
    </div>
  );
}
