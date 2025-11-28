"use client";

import { useState } from "react";
import Image from "next/image";
import type { Place } from "@/app/trips/_types/place";

type Props = {
  items: Place[];
  activeId: string | null;
  onFocusPlace: (p: Place) => void;
  onReorder: (startIndex: number, endIndex: number) => void;
  onCreateTodayNote?: (items: Place[]) => void;
};

export default function WishlistTodayTab({
  items,
  activeId,
  onFocusPlace,
  onReorder,
  onCreateTodayNote,
}: Props) {
  const todayCount = items.length;
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  function handleDragStart(index: number) {
    setDragIndex(index);
  }

  function handleDragOver(e: React.DragEvent<HTMLLIElement>) {
    e.preventDefault();
  }

  function handleDrop(index: number) {
    if (dragIndex === null || dragIndex === index) {
      setDragIndex(null);
      return;
    }
    onReorder(dragIndex, index);
    setDragIndex(null);
  }

  function handleCreateNote() {
    if (!onCreateTodayNote || !todayCount) return;
    onCreateTodayNote(items);
  }

  return (
    <>
      <div className="flex-1 overflow-y-auto px-4 pb-24">
        {todayCount === 0 ? (
          <p className="text-sm text-gray-400 py-2">
            오늘의 일정에 담긴 장소가 없어요.
          </p>
        ) : (
          <ul className="space-y-2">
            {items.map((p, index) => {
              const isActive = activeId === p.id;
              const order = index + 1;

              return (
                <li
                  key={p.id}
                  role="button"
                  tabIndex={0}
                  draggable
                  onDragStart={() => handleDragStart(index)}
                  onDragOver={handleDragOver}
                  onDrop={() => handleDrop(index)}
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
                      ? "border-[#FF3B30] ring-2 ring-[#FF3B30]/20"
                      : "border-gray-200 hover:border-[#FF3B30]/60",
                    dragIndex === index ? "opacity-70" : "",
                  ].join(" ")}
                >
                  <div className="flex items-start gap-3">
                    {/* 순번 */}
                    <div className="mt-1">
                      <span className="inline-flex items-center justify-center w-5 h-5 text-[11px] font-semibold rounded-full border border-gray-300 text-gray-700">
                        {order}
                      </span>
                    </div>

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
          onClick={handleCreateNote}
          disabled={todayCount === 0}
          className="w-full h-10 rounded-[10px] bg-[#008CFF] text-white text-sm font-medium
                     disabled:opacity-50 disabled:cursor-not-allowed
                     hover:bg-[#008CFF]/90 focus:outline-none focus:ring-2 focus:ring-[#008CFF]/40"
        >
          오늘의 트립노트 만들기
        </button>
      </div>
    </>
  );
}
