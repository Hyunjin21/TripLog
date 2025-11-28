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
  // ESC 키로 닫기 + 바디 스크롤 방지
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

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

  const safeTitle = title || "여행 제목";
  const safeDateText = dateText || "";
  const safeContent =
    content || "AI가 생성한 여행 일지가 여기에 표시됩니다.";

  const hasImages = images && images.length > 0;
  const [first, ...rest] = hasImages ? images : [];

  return (
    <div
      className="fixed inset-0 z-[1000] overflow-y-auto p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="AI 트립노트 미리보기"
    >
      {/* 배경 오버레이 */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
        aria-hidden
      />

      {/* 모달 창 */}
      <div className="relative mx-auto my-10 w-full max-w-[900px] rounded-[20px] bg-white shadow-2xl animate-fade-in-up">
        {/* 우상단 X 버튼 */}
        <button
          onClick={onClose}
          aria-label="닫기"
          className="absolute right-4 top-4 rounded-full p-2 text-[#959595] transition-colors hover:bg-[#E5E5E5] hover:text-[#323232]"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        {/* 내용 전체 */}
        <div className="p-6 pt-10 md:p-8 md:pt-12">
          {/* 제목 & 날짜 */}
          <div className="mb-6 text-center">
            {safeDateText && (
              <span className="mb-3 inline-block rounded-[8px] bg-blue-50 px-3 py-1 text-xs font-bold text-[#008CFF]">
                {safeDateText}
              </span>
            )}
            <h3 className="text-2xl font-bold text-[#323232] md:text-3xl leading-tight">
              {safeTitle}
            </h3>
          </div>

          {/* 이미지 영역 */}
          {hasImages && (
            <div className="mb-4 w-full overflow-x-auto pb-2 custom-scrollbar">
              <div className="flex h-[300px] w-max gap-3">
                {/* 첫 번째 이미지 (300x300) */}
                {first && (
                  <div className="relative h-full w-[300px] shrink-0 overflow-hidden rounded-[12px]">
                    <img
                      src={first}
                      alt="대표 이미지"
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}

                {images.length < 7 ? (
                  rest.map((src, i) => (
                    <div
                      key={i}
                      className="relative h-full w-[300px] shrink-0 overflow-hidden rounded-[12px]"
                    >
                      <img
                        src={src}
                        alt={`추가 이미지 ${i + 2}`}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ))
                ) : (
                  rest.length > 0 && (
                    <div className="grid h-full grid-flow-col grid-rows-2 gap-3">
                      {rest.map((src, i) => (
                        <div
                          key={i}
                          className="relative h-[144px] w-[144px] shrink-0 overflow-hidden rounded-[12px]"
                        >
                          <img
                            src={src}
                            alt={`추가 이미지 ${i + 2}`}
                            className="h-full w-full object-cover"
                          />
                        </div>
                      ))}
                    </div>
                  )
                )}
              </div>
            </div>
          )}

          {/* 안내 문구 */}
          {hasImages && images.length >= 3 && (
            <p className="mb-6 text-center text-xs text-[#959595]">
              오른쪽으로 스크롤하여 더 많은 사진을 확인하세요
            </p>
          )}

          {/* 본문 내용 */}
          <div className="mb-8 max-w-none whitespace-pre-line text-[15px] leading-relaxed text-[#323232] md:text-base">
            {safeContent}
          </div>

          {/* 하단 안내 + 트립노트 보러가기 */}
          <div className="border-t border-[#E5E5E5] pt-4 text-center md:pt-6">
            <p className="mb-4 text-xs text-[#646464] md:text-sm">
              작성된 트립노트는 &lsquo;트립노트 모아보기&rsquo;에서 언제든 다시
              확인할 수 있어요.
            </p>
            <div className="flex justify-center">
              <Link
                href="/tripnotes"
                className="flex h-[48px] items-center justify-center rounded-[10px] bg-[#008CFF] px-8 text-sm font-bold text-white shadow-md transition-all hover:bg-[#0070CC] hover:scale-[0.99] md:text-base"
              >
                트립노트 보러가기
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
