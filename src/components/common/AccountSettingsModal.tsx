"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { apiPatch, apiDelete, apiPost } from "@/lib/apiClient";
import AlertModal from "@/components/common/AlertModal";

type Props = {
  open: boolean;
  onClose: () => void;
  currentNickname?: string;
  onNicknameUpdated?: (nickname: string) => void;
};

// Alert 상태 관리
type AlertState = {
  open: boolean;
  type: "alert" | "confirm";
  title: string;
  desc: string;
  onConfirm?: () => void;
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

  const [passwordSending, setPasswordSending] = React.useState(false);
  const [passwordMessage, setPasswordMessage] =
    React.useState<string | null>(null);

  // 알림/확인 모달 상태
  const [alertState, setAlertState] = React.useState<AlertState>({
    open: false,
    type: "alert",
    title: "",
    desc: "",
  });

  const showAlert = (title: string, desc: string) => {
    setAlertState({
      open: true,
      type: "alert",
      title,
      desc,
    });
  };

  const showConfirm = (
    title: string,
    desc: string,
    onConfirm: () => void,
  ) => {
    setAlertState({
      open: true,
      type: "confirm",
      title,
      desc,
      onConfirm,
    });
  };

  const closeAlert = () => {
    setAlertState((prev) => ({ ...prev, open: false, onConfirm: undefined }));
  };

  // ESC / 스크롤 막기 / 닉네임 초기화
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();

    if (open) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", onKey);

      setNickname(currentNickname ?? "");
      setError(null);
      setPasswordMessage(null);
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

      // 부모 상태 업데이트
      onNicknameUpdated?.(trimmed);

      // 다른 곳에도 변경 알리기
      if (typeof window !== "undefined") {
        window.dispatchEvent(
          new CustomEvent("app-user-nickname-changed", {
            detail: { nickname: trimmed },
          }),
        );
      }

      showAlert("닉네임 변경", "닉네임이 변경되었습니다.");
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

  // 비밀번호 변경 메일 요청
  const handleRequestPasswordChange = async () => {
    if (passwordSending) return;

    setPasswordSending(true);
    setPasswordMessage(null);

    try {
      await apiPost("/api/user/password-change");
      setPasswordMessage(
        "비밀번호 변경 메일을 발송했습니다. 메일함을 확인해 주세요.",
      );
    } catch (e: any) {
      console.error(
        "[AccountSettingsModal] 비밀번호 변경 메일 요청 실패:",
        e,
      );
      setPasswordMessage(
        "비밀번호 변경 메일 발송 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.",
      );
    } finally {
      setPasswordSending(false);
    }
  };

  // 실제 회원탈퇴 처리 (confirm 후 실행)
  const performDeleteUser = async () => {
    if (deleting) return;
    closeAlert(); // 확인 모달 닫기

    setDeleting(true);
    try {
      // 회원탈퇴
      await apiDelete("/api/user");

      // 로그아웃 (실패해도 흐름 계속)
      try {
        await apiPost("/api/auth/logout");
      } catch (e) {
        console.warn(
          "[AccountSettingsModal] 탈퇴 후 로그아웃 호출 실패 (무시 가능):",
          e,
        );
      }

      // 쿠키/전역 상태/라우팅 처리
      if (typeof document !== "undefined") {
        document.cookie = "isLoggedIn=; path=/; max-age=0";
      }
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("app-logout"));
      }

      showAlert("회원탈퇴 완료", "회원탈퇴가 완료되었습니다.");
      onClose();
      router.push("/");
    } catch (e: any) {
      console.error("[AccountSettingsModal] 회원탈퇴 실패:", e);
      showAlert("회원탈퇴", "회원탈퇴 처리 중 오류가 발생했습니다.");
    } finally {
      setDeleting(false);
    }
  };

  // 탈퇴 버튼 클릭 → confirm 모달 띄우기
  const handleDeleteUserClick = () => {
    if (deleting) return;

    showConfirm(
      "회원탈퇴",
      "정말 회원탈퇴 하시겠어요?\n탈퇴 후에는 계정을 다시 복구할 수 없습니다.",
      performDeleteUser,
    );
  };

  return (
    <>
      <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 sm:p-6">
        {/* 배경 */}
        <div
          className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
          onClick={onClose}
        />

        {/* 모달 창 */}
        <div className="relative w-full max-w-[500px] animate-fade-in-up overflow-hidden rounded-[20px] bg-white shadow-2xl">
          {/* 헤더 */}
          <div className="flex items-center justify-between border-b border-neutral-200 px-6 py-5">
            <h2 className="text-xl font-bold text-[#323232]">계정 설정</h2>
            <button
              onClick={onClose}
              className="rounded-full p-2 text-[#959595] transition-colors hover:bg-neutral-100 hover:text-[#323232]"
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
          </div>

          {/* 본문 */}
          <div className="p-6 md:p-8">
            {/* 닉네임 변경 */}
            <div className="mb-8">
              <label className="mb-2 block text-sm font-bold text-[#323232]">
                닉네임
              </label>
              <div className="flex gap-3">
                <input
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="변경할 닉네임을 입력해주세요"
                  maxLength={20}
                  className="flex-1 rounded-[10px] border border-[#959595] bg-white px-4 py-2.5 text-[#323232] placeholder:text-[#959595] outline-none transition-all focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/20"
                  disabled={saving || deleting || passwordSending}
                />
                <button
                  onClick={handleSaveNickname}
                  disabled={saving || deleting || passwordSending}
                  className="shrink-0 rounded-[10px] bg-[#008CFF] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#0070CC] disabled:opacity-50"
                >
                  {saving ? "저장중" : "저장"}
                </button>
              </div>
              {error && (
                <p className="mt-2 text-sm text-red-500">{error}</p>
              )}
            </div>

            <hr className="my-6 border-neutral-200" />

            {/* 비밀번호 변경 */}
            <div className="mb-8">
              <h3 className="mb-2 text-base font-bold text-[#323232]">
                비밀번호 변경
              </h3>
              <p className="mb-4 text-sm leading-relaxed text-[#646464]">
                비밀번호를 변경하시려면, 등록된 이메일 주소로 전송되는 확인
                링크를 통해 진행해 주세요.
              </p>

              {passwordMessage && (
                <div className="mb-4 rounded-[8px] bg-[#008CFF]/5 p-3 text-sm text-[#008CFF]">
                  {passwordMessage}
                </div>
              )}

              <button
                type="button"
                onClick={handleRequestPasswordChange}
                disabled={passwordSending || saving || deleting}
                className="w-full rounded-[10px] border border-[#008CFF] bg-white px-4 py-3 text-sm font-bold text-[#008CFF] transition-colors hover:bg-[#008CFF]/5 disabled:opacity-60"
              >
                {passwordSending
                  ? "메일 발송 중..."
                  : "비밀번호 변경 메일 보내기"}
              </button>
            </div>

            <hr className="my-6 border-neutral-200" />

            {/* 회원 탈퇴 */}
            <div className="flex items-center justify-between">
              <span className="text-sm text-[#646464]">
                더 이상 이용하지 않으시나요?
              </span>
              <button
                type="button"
                onClick={handleDeleteUserClick}
                disabled={deleting || saving || passwordSending}
                className="text-sm font-medium text-[#959595] underline decoration-[#959595]/60 transition-colors hover:text-red-500 hover:decoration-red-500 disabled:opacity-60"
              >
                {deleting ? "탈퇴 처리 중..." : "회원탈퇴"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 공통 알림/확인 모달 */}
      <AlertModal
        open={alertState.open}
        type={alertState.type}
        title={alertState.title}
        description={alertState.desc}
        onClose={closeAlert}
        onConfirm={alertState.onConfirm}
      />
    </>
  );
}
