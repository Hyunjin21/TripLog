"use client";

import * as React from "react";
import TripCard from "./TripCard";

const MOCK = Array.from({ length: 6 }).map((_, i) => ({
  id: String(i + 1),
  title: "제주 여행",
  date: "2025.11.04",
  cover: "/images/BackgroundImage.png",
}));

export default function TripCarousel() {
  const ref = React.useRef<HTMLDivElement | null>(null);

  const scrollByCard = (dir: "left" | "right") => {
    const el = ref.current;
    if (!el) return;
    const cardWidth = 420;
    el.scrollBy({
      left: dir === "left" ? -cardWidth * 1 : cardWidth * 1,
      behavior: "smooth",
    });
  };

  return (
    <div className="relative flex items-center">
      <button
        aria-label="왼쪽"
        onClick={() => scrollByCard("left")}
        className="cursor-pointer w-[60px] h-[30px]"
      >
        <img src="/icons/ArrowLeftIcon.svg" className="w-[60px] h-[30px]"/>
      </button>

      <div
        ref={ref}
        className="flex gap-[20px] overflow-x-auto scroll-smooth px-[50px] pb-2 [-webkit-overflow-scrolling:touch]"
      >
        {MOCK.map((t) => (
          <TripCard key={t.id} {...t} />
        ))}
      </div>

      <button
        aria-label="오른쪽"
        onClick={() => scrollByCard("right")}
        className="cursor-pointer w-[60px] h-[30px]"
      >
        <img src="/icons/ArrowRightIcon.svg" className="w-[60px] h-[30px]"/>
      </button>
    </div>
  );
}
