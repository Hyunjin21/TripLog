"use client";

import Image from "next/image";
import type { Place } from "@/app/trips/_types/place";

type Variant = "search" | "ai";

type Props = {
  place: Place;
  active?: boolean;
  variant: Variant;
  onFocus: (p: Place) => void;
  onPrimaryAction?: (p: Place) => void;
  primaryActionLabel?: string;
};

export default function PlaceCard({
  place,
  active,
  variant,
  onFocus,
  onPrimaryAction,
  primaryActionLabel = "추가",
}: Props) {
  function handleClick() {
    onFocus(place);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onFocus(place);
    }
  }

  const emptyAddressText =
    variant === "search" ? "주소 정보 없음" : "설명 없음";

  const fallbackIcon =
    variant === "search" ? (
      <svg width="18" height="18" viewBox="0 0 24 24" className="opacity-70">
        <path
          d="M12 22s7-5.5 7-12a7 7 0 1 0-14 0c0 6.5 7 12 7 12z"
          stroke="currentColor"
          strokeWidth="1.4"
          fill="none"
        />
      </svg>
    ) : (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <path
          d="M13 3L4 14h6l-1 7 9-11h-6l1-7z"
          stroke="currentColor"
          strokeWidth="1.4"
        />
      </svg>
    );

  return (
    <li
      role="button"
      tabIndex={0}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      className={[
        "rounded-xl border bg-white p-3 shadow-sm transition",
        active
          ? "border-[#008CFF] ring-2 ring-[#008CFF]/20"
          : "border-gray-200 hover:border-gray-300",
      ].join(" ")}
    >
      <div className="flex items-start gap-3">
        <div className="mt-1">
          {place.thumbnailUrl ? (
            <Image
              src={place.thumbnailUrl}
              alt={place.name}
              width={100}
              height={100}
              className="h-14 w-14 rounded-md object-cover"
            />
          ) : (
            fallbackIcon
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-gray-800 truncate">
            {place.name}
          </p>
          <p className="text-xs text-gray-500 truncate">
            {place.address ?? emptyAddressText}
          </p>
          {place.category && (
            <span className="mt-1 inline-block rounded-full border px-2 py-0.5 text-[11px] text-gray-600">
              {place.category}
            </span>
          )}
        </div>

        {onPrimaryAction && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onPrimaryAction(place);
            }}
            className="rounded-[10px] border px-3 py-1.5 text-xs hover:bg-gray-50"
          >
            {primaryActionLabel}
          </button>
        )}
      </div>
    </li>
  );
}
