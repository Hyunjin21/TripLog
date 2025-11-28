"use client";

import * as React from "react";
import TripCard from "./TripCard";

type Trip = {
  tripId: string;
  title: string;
  date: string;
  cover?: string | null;
};

type TripCarouselProps = {
  trips: Trip[];
  onDeleteTrip?: (tripId: string) => void;
  highlightId?: string | null;
};

const GAP_PX = 20;

export default function TripCarousel({
  trips,
  onDeleteTrip,
  highlightId,
}: TripCarouselProps) {
  const ref = React.useRef<HTMLDivElement | null>(null);

  if (trips.length === 0) return null;

  const scrollByCard = (dir: "left" | "right") => {
    const el = ref.current;
    if (!el) return;

    const firstCard = el.querySelector<HTMLElement>("[data-trip-card]");
    const cardWidth = firstCard?.getBoundingClientRect().width ?? 380;
    const step = cardWidth + GAP_PX;

    el.scrollBy({
      left: dir === "left" ? -step : step,
      behavior: "smooth",
    });
  };

  const showArrows = trips.length >= 5;

  return (
    <div className="group relative flex items-center">
      {showArrows && (
        <button
          aria-label="이전"
          onClick={() => scrollByCard("left")}
          className="absolute left-[-20px] top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white shadow-lg opacity-0 transition-opacity group-hover:opacity-100 hover:bg-gray-100"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path
              d="M15 19l-7-7 7-7"
              stroke="#333"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      )}

      <div
        ref={ref}
        className="
          flex w-full gap-[20px]
          overflow-x-auto scroll-smooth pb-4 pt-2
          [-webkit-overflow-scrolling:touch]
          no-scrollbar
          pl-0 pr-0
        "
        style={{
          scrollbarWidth: "none",
          msOverflowStyle: "none",
        }}
      >
        {trips.map((t) => (
          <TripCard
            key={t.tripId}
            tripId={t.tripId}
            title={t.title}
            date={t.date}
            cover={t.cover ?? ""}
            onDelete={onDeleteTrip ? () => onDeleteTrip(t.tripId) : undefined}
            isNew={highlightId === t.tripId}
          />
        ))}
      </div>

      {showArrows && (
        <button
          aria-label="다음"
          onClick={() => scrollByCard("right")}
          className="absolute right-[-20px] top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white shadow-lg opacity-0 transition-opacity group-hover:opacity-100 hover:bg-gray-100"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path
              d="M9 5l7 7-7 7"
              stroke="#333"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      )}
    </div>
  );
}
