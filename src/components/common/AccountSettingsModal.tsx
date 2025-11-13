"use client";

import * as React from "react";

type Props = {
  open: boolean;
  onClose: () => void;
};

export default function AccountSettingsModal({ open, onClose }: Props) {
  const [nickname, setNickname] = React.useState("");

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    if (open) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", onKey);
    }
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative z-10 w-[660px] rounded-[10px] bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b px-6 py-4">
          <p className="text-[22px] font-bold">계정 설정</p>
          <button
            aria-label="닫기"
            onClick={onClose}
            className="cursor-pointer"
          >
            <img src="/icons/CloseIcon.svg"/>
          </button>
        </div>

        <div className="px-[60px] py-[20px]">
          <label className="mb-[10px] block text-[16px]">닉네임</label>
          <div className="flex flex-col items-end gap-[20px]">
            <input
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="변경할 닉네임을 입력해주세요"
              className="w-[540px] h-[46px] w-full rounded-[10px] border border-[#646464] px-[20px] outline-none focus:border-primary"
            />
            <button
              className="w-[60px] h-[26px] text-[14px] font-medium shrink-0 rounded-[5px] bg-primary text-white cursor-pointer"
              onClick={() => {
                // API 연결
                alert(`닉네임 저장: ${nickname || "(입력값 없음)"}`);
                onClose();
              }}
            >
              저장
            </button>
          </div>

          <div className="mt-6 text-[14px] text-neutral-500">
            회원정보를 삭제하고 싶으신가요?{" "}
            <button onClick={() => alert("회원탈퇴(미구현)")}>
              회원탈퇴
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
