"use client";

import * as React from "react";
import Link from "next/link";

type Props = {
  open: boolean;
  onClose: () => void;
  images: string[];
  title?: string;
  dateText?: string;
  content?: string; 
};

export default function TripNoteModal({
  open,
  onClose,
  images,
  title,
  dateText,
  content,
}: Props) {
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

  // 안전한 fallback 값들
  const safeTitle = title || "여행 제목";
  const safeDateText = dateText || "";
  const safeContent =
    content || "AI가 생성한 여행 일지가 여기에 표시됩니다.";

  const hasImages = images && images.length > 0;
  const [first, ...rest] = hasImages ? images : [];

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-label="AI 트립노트 미리보기"
    >
      {/* 배경 오버레이 */}
      <div
        className="absolute inset-0 bg-black/50"
        onClick={onClose}
        aria-hidden
      />

      {/* 모달 박스 */}
      <div className="relative z-10 flex h-[800px] max-h-[90vh] w-[750px] flex-col rounded-[10px] bg-white p-[40px] shadow-md">
        {/* 오른쪽 상단 닫기 버튼 */}
        <button
          aria-label="닫기"
          onClick={onClose}
          className="absolute right-[30px] top-[30px] cursor-pointer"
        >
          <img src="/icons/CloseIcon.svg" alt="닫기" />
        </button>

        {/* 상단 중앙 타이틀 */}
        <div className="mb-[15px] text-center">
          <p className="text-[32px] font-bold">오늘의 트립노트</p>
        </div>

        {/* 제목 + 날짜 */}
        <div className="mb-[10px] flex items-center gap-[12px]">
          <p className="text-[22px] font-bold">{safeTitle}</p>
          {safeDateText && (
            <span className="text-[22px] font-bold">
              {safeDateText}
            </span>
          )}
        </div>

        {/* 이미지 영역 */}
        {hasImages ? (
          <div className="mb-[20px] w-full overflow-x-auto [-webkit-overflow-scrolling:touch]">
            <div className="flex w-max gap-[20px] pr-[20px]">
              <div className="aspect-square w-[300px] shrink-0 overflow-hidden rounded-[10px]">
                {first && (
                  <img
                    src={first}
                    alt="대표 이미지"
                    className="h-full w-full object-cover"
                  />
                )}
              </div>
              {rest.length > 0 && (
                <div className="grid grid-flow-col grid-rows-2 gap-[20px]">
                  {rest.map((src, i) => (
                    <div
                      key={i}
                      className="aspect-square w-[140px] shrink-0 overflow-hidden rounded-[10px]"
                    >
                      <img
                        src={src}
                        alt={`추가 이미지 ${i + 1}`}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          // 이미지가 하나도 없을 때 표시
          <div className="mb-[20px] flex h-[200px] items-center justify-center rounded-[10px] border border-dashed border-[#D0D0D0] text-sm text-[#888]">
            아직 등록된 사진이 없어요.
          </div>
        )}

        {/* 본문 영역만 스크롤 */}
        <div className="mb-[20px] flex-1 overflow-y-auto pr-2">
          <p className="whitespace-pre-line text-[22px]">
            {safeContent}
          </p>
        </div>

        {/* 하단 버튼 (트립노트 목록으로 이동) */}
        <div className="mt-auto flex justify-center">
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
