"use client";

import React, { useEffect } from "react";

type LoadingOverlayProps = {
  open: boolean;
  message?: string;
};

export default function LoadingOverlay({
  open,
  message = "AI가 트립노트를 생성하고 있어요.\n잠시만 기다려 주세요.",
}: LoadingOverlayProps) {
  // 열렸을 때 스크롤 막기
  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[1900] flex items-center justify-center p-4">
      {/* 배경 */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />

      {/* 로딩 카드 */}
      <div className="relative flex w-full max-w-[360px] flex-col items-center rounded-[20px] bg-white px-8 py-10 text-center shadow-2xl ring-1 ring-black/5">
        <div className="mb-4 h-10 w-10 animate-spin rounded-full border-4 border-[#008CFF] border-t-transparent" />
        <p className="text-sm text-[#323232] whitespace-pre-line leading-relaxed">
          {message}
        </p>
      </div>
    </div>
  );
}
