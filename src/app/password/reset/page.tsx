"use client";

import { useEffect, useState, FormEvent } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { apiGet, apiPost } from "@/lib/apiClient";

function isStrongPassword(pw: string) {
  // 8자 이상 + 영문 + 숫자 + 특수문자 하나 이상
  return /^(?=.*[A-Za-z])(?=.*\d)(?=.*[!@#$%^&*()_\-+={}[\]|\\:;"'<>,.?/]).{8,}$/.test(
    pw,
  );
}

export default function PasswordResetPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token");

  const [validating, setValidating] = useState(true);
  const [valid, setValid] = useState(false);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [ok, setOk] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // 토큰 검증
  useEffect(() => {
    if (!token) {
      setValid(false);
      setValidating(false);
      return;
    }

    (async () => {
      try {
        const res = await apiGet(
          `/api/auth/password-reset/verify-token?token=${encodeURIComponent(
            token,
          )}`,
        );
        // 백엔드에서 true 또는 { valid: true } 형태를 가정
        setValid(res === true || !!(res as any)?.valid);
      } catch (e) {
        console.error("[PasswordResetPage] verify-token 실패:", e);
        setValid(false);
      } finally {
        setValidating(false);
      }
    })();
  }, [token]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!token || loading) return;

    setError(null);
    setOk(false);

    if (!isStrongPassword(newPassword)) {
      setError(
        "비밀번호는 8자 이상이어야 하며,\n영문/숫자/특수문자를 모두 포함해야 합니다.",
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("새 비밀번호와 비밀번호 확인이 일치하지 않습니다.");
      return;
    }

    setLoading(true);
    try {
      await apiPost("/api/auth/password-reset/complete", {
        token,
        newPassword,
      });

      setOk(true);
      // 잠시 후 로그인 페이지로 이동
      setTimeout(() => {
        router.push("/auth/login");
      }, 1500);
    } catch (e: any) {
      console.error("[PasswordResetPage] complete 실패:", e);
      setError(
        e?.message ||
          "비밀번호 변경에 실패했습니다.\n잠시 후 다시 시도해 주세요.",
      );
    } finally {
      setLoading(false);
    }
  };

  // 토큰 검증 중 화면
  if (validating) {
    return (
      <section className="animate-fade-in-up rounded-0 sm:rounded-[20px] text-center bg-white p-8 sm:shadow-xl ring-1 ring-black/5 md:p-10">
        <div className="flex flex-col items-center">
          <div className="mb-4 h-10 w-10 animate-spin rounded-full border-4 border-[#008CFF] border-t-transparent" />
          <p className="text-sm text-[#646464]">
            비밀번호 재설정 링크를 확인하고 있습니다...
          </p>
        </div>
      </section>
    );
  }

  // 토큰 무효 / 만료 화면
  if (!valid) {
    return (
      <section className="animate-fade-in-up rounded-0 sm:rounded-[20px] text-center bg-white p-8 sm:shadow-xl ring-1 ring-black/5 md:p-10">
        <div className="mb-4 flex flex-col items-center">
          <div className="mb-4 rounded-full bg-red-100 p-4 text-red-500">
            <svg
              className="h-8 w-8"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </div>
          <h2 className="mb-2 text-xl font-bold text-[#323232]">
            유효하지 않은 링크예요
          </h2>
          <p className="mb-6 text-sm text-[#646464] whitespace-pre-line">
            {"링크가 만료되었거나 이미 사용된 링크일 수 있습니다.\n비밀번호 찾기에서 다시 요청해 주세요."}
          </p>
        </div>

        <button
          type="button"
          className="h-[48px] w-full cursor-pointer rounded-[10px] bg-[#008CFF] text-sm font-bold text-white shadow-md transition-all hover:bg-[#0070CC] active:scale-[0.98]"
          onClick={() => router.push("/auth/forgot")}
        >
          비밀번호 재설정 다시 요청하기
        </button>
      </section>
    );
  }

  // 정상 토큰 → 폼 / 성공 화면
  return (
    <section className="animate-fade-in-up rounded-0 sm:rounded-[20px] bg-white p-8 sm:shadow-xl ring-1 ring-black/5 md:p-10">
      {/* 제목 영역 */}
      <div className="mb-8 text-center">
        <h1 className="text-2xl font-bold text-[#323232]">비밀번호 재설정</h1>
        <p className="mt-2 text-sm text-[#646464]">
          새로 사용할 비밀번호를 설정해 주세요
        </p>
      </div>

      {/* 비밀번호 변경 완료 상태 */}
      {ok ? (
        <div className="py-6 text-center">
          <div className="mx-auto mb-4 inline-flex h-14 w-14 items-center justify-center rounded-full bg-green-100">
            <svg
              className="h-8 w-8 text-green-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
          <h2 className="mb-2 text-lg font-bold text-[#323232]">
            비밀번호가 변경되었어요
          </h2>
          <p className="text-sm text-[#646464]">
            잠시 후 로그인 페이지로 이동합니다.
          </p>
        </div>
      ) : (
        // 비밀번호 입력 폼
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1">
            <label className="text-sm font-medium text-[#323232]">
              새 비밀번호
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.currentTarget.value)}
              className="mt-2 h-[48px] w-full rounded-[10px] border border-[#E5E5E5] px-4 outline-none transition-all focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/20"
              placeholder="비밀번호(영문 + 숫자 + 특수문자 포함 8자 이상)"
              required
              autoComplete="new-password"
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-[#323232]">
              새 비밀번호 확인
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.currentTarget.value)}
              className="mt-2 h-[48px] w-full rounded-[10px] border border-[#E5E5E5] px-4 outline-none transition-all focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/20"
              placeholder="비밀번호를 다시 입력해주세요"
              required
              autoComplete="new-password"
            />
          </div>

          {/* 에러 메시지 */}
          {error && (
            <div className="rounded-[8px] bg-red-50 p-3 text-center text-sm text-red-500 whitespace-pre-line">
              {error}
            </div>
          )}

          {/* 버튼 */}
          <button
            type="submit"
            disabled={loading}
            className="h-[50px] w-full cursor-pointer rounded-[10px] bg-[#008CFF] text-base font-bold text-white shadow-md transition-all hover:bg-[#0070CC] active:scale-[0.98] disabled:opacity-50"
          >
            {loading ? "변경 중..." : "비밀번호 변경하기"}
          </button>
        </form>
      )}
    </section>
  );
}
