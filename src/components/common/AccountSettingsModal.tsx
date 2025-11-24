"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { apiPatch, apiDelete, apiPost } from "@/lib/apiClient";

type Props = {
  open: boolean;
  onClose: () => void;
  currentNickname?: string;
  onNicknameUpdated?: (nickname: string) => void;
};

export default function AccountSettingsModal({
  open,
  onClose,
  currentNickname,
  onNicknameUpdated,
}: Props) {
  const router = useRouter();
  
  const [nickname, setNickname] = React.useState("");
  const [saving, setSaving] = React.useState(false);
  const [deleting, setDeleting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    if (open) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", onKey);
      // 모달 열릴 때 현재 닉네임으로 초기화
      setNickname(currentNickname ?? "");
      setError(null);
    }
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose, currentNickname]);

  if (!open) return null;

  // 닉네임 저장
  const handleSaveNickname = async () => {
    const trimmed = nickname.trim();
    if (!trimmed) {
      setError("닉네임을 입력해 주세요.");
      return;
    }

    setSaving(true);
    setError(null);

    try {
      await apiPatch("/api/user", { nickname: trimmed });

      // Header 내부 상태 업데이트
      onNicknameUpdated?.(trimmed);

      // 다른 컴포넌트에도 변경 알리기 (홈 등)
      if (typeof window !== "undefined") {
        window.dispatchEvent(
          new CustomEvent("app-user-nickname-changed", {
            detail: { nickname: trimmed },
          })
        );
      }

      alert("닉네임이 변경되었습니다.");
      onClose();
    } catch (e: any) {
      console.error("[AccountSettingsModal] 닉네임 변경 실패:", e);
      const msg = e?.message ?? "";

      if (msg.includes("유효하지 않은 닉네임") || msg.includes("400")) {
        setError("유효하지 않은 닉네임입니다.");
      } else if (msg.includes("401")) {
        setError("로그인이 필요합니다. 다시 로그인 후 시도해주세요.");
      } else {
        setError("닉네임 변경 중 오류가 발생했습니다.");
      }
    } finally {
      setSaving(false);
    }
  };

  // 회원탈퇴
  const handleDeleteUser = async () => {
    if (deleting) return;

    const ok = window.confirm(
      "정말 회원탈퇴 하시겠어요?\n\n탈퇴 후에는 계정을 다시 복구할 수 없습니다."
    );
    if (!ok) return;

    setDeleting(true);
    try {
      // 회원탈퇴
      await apiDelete("/api/user");

      // 세션/토큰 정리 (실패해도 흐름은 계속)
      try {
        await apiPost("/api/auth/logout");
      } catch (e) {
        console.warn(
          "[AccountSettingsModal] 탈퇴 후 로그아웃 호출 실패 (무시 가능):",
          e
        );
      }

      // 프론트 상태/쿠키/전역 상태 정리
      alert("회원탈퇴가 완료되었습니다.");

      if (typeof document !== "undefined") {
        document.cookie = "isLoggedIn=; path=/; max-age=0";
      }
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("app-logout"));
      }

      onClose();
      router.push("/");
    } catch (e: any) {
      console.error("[AccountSettingsModal] 회원탈퇴 실패:", e);
      alert(e?.message || "회원탈퇴 처리 중 오류가 발생했습니다.");
    } finally {
      setDeleting(false);
    }
  };

  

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
            <img src="/icons/CloseIcon.svg" />
          </button>
        </div>

        <div className="px-[60px] py-[20px]">
          <label className="mb-[10px] block text-[16px]">닉네임</label>
          <div className="flex flex-col items-end gap-[20px]">
            <input
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="변경할 닉네임을 입력해주세요"
              className="h-[46px] w-[540px] rounded-[10px] border border-[#646464] px-[20px] outline-none focus:border-primary"
              maxLength={20}
              disabled={saving}
            />
            {error && (
              <p className="w-full text-left text-[14px] text-red-500">
                {error}
              </p>
            )}
            <button
              className="h-[26px] w-[60px] shrink-0 cursor-pointer rounded-[5px] bg-primary text-[14px] font-medium text-white disabled:opacity-60"
              onClick={handleSaveNickname}
              disabled={saving}
            >
              {saving ? "저장중" : "저장"}
            </button>
          </div>

          <div className="mt-6 text-[14px] text-neutral-500">
            회원정보를 삭제하고 싶으신가요?{" "}
            <button
              type="button"
              className="text-neutral-500 underline disabled:opacity-60"
              onClick={handleDeleteUser}
              disabled={deleting || saving}
            >
              {deleting ? "탈퇴 처리 중..." : "회원탈퇴"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
