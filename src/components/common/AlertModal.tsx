"use client";

import React, { useEffect } from "react";

type Props = {
  open: boolean;
  type?: "alert" | "confirm"; 
  title?: string;
  description: string;
  onClose: () => void;
  onConfirm?: () => void; 
  confirmLabel?: string;
  cancelLabel?: string;
};

export default function AlertModal({
  open,
  type = "alert",
  title = "알림",
  description,
  onClose,
  onConfirm,
  confirmLabel = "확인",
  cancelLabel = "취소",
}: Props) {
  // 모달 열렸을 때 스크롤 막기
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    
    if (open) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKey);
    }
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4">
      {/* 배경 */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" 
        onClick={type === 'alert' ? onClose : undefined} 
      />

      {/* 모달 박스 */}
      <div className="relative w-full max-w-[400px] animate-fade-in-up flex-col overflow-hidden rounded-[20px] bg-white p-8 shadow-2xl ring-1 ring-black/5">
        
        {/* 내용 */}
        <div className="text-center">
          {title && <h3 className="mb-2 text-xl font-bold text-gray-900">{title}</h3>}
          <p className="whitespace-pre-line text-gray-600 leading-relaxed">
            {description}
          </p>
        </div>

        {/* 버튼 영역 */}
        <div className="mt-8 flex gap-3">
          {type === "confirm" && (
            <button
              onClick={onClose}
              className="flex-1 h-[48px] rounded-[10px] border border-gray-300 bg-white text-base font-bold text-gray-600 hover:bg-gray-50 transition-colors"
            >
              {cancelLabel}
            </button>
          )}
          <button
            onClick={() => {
              if (type === "confirm" && onConfirm) {
                onConfirm();
              } else {
                onClose();
              }
            }}
            className="flex-1 h-[48px] rounded-[10px] bg-[#008CFF] text-base font-bold text-white shadow-md hover:bg-[#0070CC] transition-colors"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}