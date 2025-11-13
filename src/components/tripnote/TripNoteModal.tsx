"use client";

import * as React from "react";
import Link from "next/link";

export default function TripNoteModal({
  open,
  onClose,
  // props로 넘어온 images는 지금은 무시하고 임시 6장 사용
  images: _images,
  title = "오늘의 트립노트",
  dateText = "2025.11.04",
  summary = `2025년 11월 2일, 서울의 역사를 거닐다.
  경복궁의 웅장함부터 국립현대미술관,
  북촌 한옥마을의 정취까지 함께한 하루였습니다.`,
}: {
  open: boolean;
  onClose: () => void;
  images: string[];
  title?: string;
  dateText?: string;
  summary?: string;
}) {
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    if (open) {
      document.addEventListener("keydown", onKey);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  // 임시 6장
  const PLACEHOLDER = Array.from({ length: 6 }, () => "/images/BackgroundImage.png");
  const useImages = PLACEHOLDER;
  const [first, ...rest] = useImages;

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-label="AI 트립노트 미리보기"
    >
      {/* 배경 */}
      <div className="absolute inset-0 bg-black/50" onClick={onClose} aria-hidden />

      <div className="relative z-10 w-[750px] rounded-[10px] bg-white p-[40px] shadow-md">
        <div className="flex items-center justify-between mb-[40px]">
          <div className="flex items-center gap-[20px]">
            <p className="font-bold text-[32px]">날짜</p>
            <span className="font-bold text-[22px]">{dateText}</span>
          </div>
          <button aria-label="닫기" onClick={onClose} className="cursor-pointer">
            <img src="/icons/CloseIcon.svg"/>
          </button>
        </div>

        <div className="mb-[40px] w-[670px] overflow-x-auto [-webkit-overflow-scrolling:touch]">
          <div className="flex w-max gap-[20px] pr-[20px]">
          {/* 대표 이미지 */}
            <div className="aspect-square w-[300px] shrink-0 overflow-hidden rounded-[10px]">
              {first && (
              <img src={first} alt="대표 이미지" className="h-full w-full object-cover" />
              )}
            </div>
            <div className="grid grid-flow-col grid-rows-2 gap-[20px]">
              {rest.map((src, i) => (
              <div
                key={i}
                className="aspect-square w-[140px] shrink-0 overflow-hidden rounded-[10px]"
              >
                <img src={src} alt={`추가 이미지 ${i + 1}`} className="h-full w-full object-cover" />
              </div>
              ))}
            </div>
          </div>
        </div>

        <p className="mb-[20px] font-bold text-[32px]">{title}</p>
        <p className="mb-[40px] whitespace-pre-line text-[22px]">
          {summary}
        </p>

        <div className="flex justify-center">
          <Link
            href="/tripnotes"
            className="flex h-[52px] w-[350px] items-center justify-center rounded-[10px] bg-primary text-[16px] text-white"
          >
            트립노트 모아보기 바로가기
          </Link>
        </div>
      </div>
    </div>
  );
}
