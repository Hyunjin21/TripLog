"use client";

import * as React from "react";
import TripCard from "./TripCard";

type Trip = {
  tripId: string;
  title: string;
  date: string;
  cover: string;
};

type TripCarouselProps = {
  trips: Trip[];
  onDeleteTrip?: (tripId: string) => void;
};

export default function TripCarousel({
  trips,
  onDeleteTrip,
}: TripCarouselProps) {
  const ref = React.useRef<HTMLDivElement | null>(null);

  if (trips.length === 0) return null;

  const scrollByCard = (dir: "left" | "right") => {
    const el = ref.current;
    if (!el) return;
    const cardWidth = 420;
    el.scrollBy({
      left: dir === "left" ? -cardWidth : cardWidth,
      behavior: "smooth",
    });
  };

  // 화살표
  const showArrows = trips.length >= 5;

  return (
    <div className="relative flex items-center">
      <button
        aria-label="왼쪽"
        onClick={() => showArrows && scrollByCard("left")}
        disabled={!showArrows}
        className={`w-[60px] h-[30px] flex-shrink-0 cursor-pointer ${
          showArrows ? "" : "invisible pointer-events-none"
        }`}
      >
        <img
          src="/icons/ArrowLeftIcon.svg"
          className="w-[60px] h-[30px]"
          alt="왼쪽 이동"
        />
      </button>

      <div
        ref={ref}
        className={`flex gap-[20px] overflow-x-auto scroll-smooth pb-2 [-webkit-overflow-scrolling:touch] custom-scrollbar ${
          // 4개 이하 오른쪽 padding 제거
          trips.length <= 4 ? "pl-[30px] pr-0" : "px-[30px]"
        }`}
      >
        {trips.map((t) => (
          <TripCard
            key={t.tripId}
            tripId={t.tripId}
            title={t.title}
            date={t.date}
            cover={t.cover}
            onDelete={onDeleteTrip ? () => onDeleteTrip(t.tripId) : undefined}
          />
        ))}
      </div>

      <button
        aria-label="오른쪽"
        onClick={() => showArrows && scrollByCard("right")}
        disabled={!showArrows}
        className={`w-[60px] h-[30px] flex-shrink-0 cursor-pointer ${
          showArrows ? "" : "invisible pointer-events-none"
        }`}
      >
        <img
          src="/icons/ArrowRightIcon.svg"
          className="w-[60px] h-[30px]"
          alt="오른쪽 이동"
        />
      </button>
    </div>
  );
}
