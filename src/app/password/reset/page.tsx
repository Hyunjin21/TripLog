"use client";

import { useEffect, useState, FormEvent } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { apiGet, apiPost } from "@/lib/apiClient";

export default function PasswordResetPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token");

  const [validating, setValidating] = useState(true);
  const [valid, setValid] = useState(false);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [ok, setOk] = useState<string | null>(null);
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
            token
          )}`
        );
        setValid(res === true || !!res?.valid);
      } catch (e) {
        console.error("[PasswordResetPage] verify-token 실패:", e);
        setValid(false);
      } finally {
        setValidating(false);
      }
    })();
  }, [token]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!token || loading) return; 

    setError(null);
    setOk(null);

    if (newPassword.length < 8) {
      setError("비밀번호는 8자 이상이어야 합니다.");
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
      setOk("비밀번호가 변경되었습니다. 다시 로그인해 주세요.");

      setTimeout(() => {
        router.push("/auth/login");
      }, 1500);
    } catch (e: any) {
      console.error("[PasswordResetPage] complete 실패:", e);
      setError(e?.message || "비밀번호 변경에 실패했습니다.");
    } finally {
      setLoading(false);
    }
  };

  if (validating) {
    return (
      <section className="p-6">
        <p className="text-center text-sm text-[#646464]">
          비밀번호 재설정 링크를 확인하고 있습니다...
        </p>
      </section>
    );
  }

  if (!valid) {
    return (
      <section className="p-6">
        <h1 className="mb-4 text-xl font-semibold text-[#646464]">
          비밀번호 재설정
        </h1>
        <p className="text-sm text-red-600">
          토큰이 유효하지 않거나 만료되었습니다. 다시 비밀번호 찾기를 진행해 주세요.
        </p>
        <button
          className="mt-4 rounded-md bg-[#008CFF] px-4 py-2 text-sm font-semibold text-white"
          onClick={() => router.push("/auth/forgot")}
        >
          비밀번호 재설정 다시 요청하기
        </button>
      </section>
    );
  }

  return (
    <section className="p-6">
      <h1 className="mb-4 text-center text-xl font-semibold text-[#646464]">
        새 비밀번호 설정
      </h1>
      <hr className="my-7 border-t border-[#959595]" />

      <form onSubmit={handleSubmit} className="mx-auto max-w-md space-y-4">
        <div className="space-y-1">
          <label className="text-sm text-[#323232]">새 비밀번호</label>
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.currentTarget.value)}
            className="mt-1 w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-[#008CFF]"
            placeholder="새 비밀번호를 입력하세요"
            required
            autoComplete="new-password"
          />
        </div>

        <div className="space-y-1">
          <label className="text-sm text-[#323232]">새 비밀번호 확인</label>
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.currentTarget.value)}
            className="mt-1 w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-[#008CFF]"
            placeholder="다시 한 번 입력하세요"
            required
            autoComplete="new-password"
          />
        </div>

        {error && (
          <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}
        {ok && (
          <div className="rounded-md border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700">
            {ok}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-md bg-[#008CFF] px-4 py-2 font-semibold text-white disabled:opacity-60"
        >
          {loading ? "변경 중..." : "비밀번호 변경하기"}
        </button>
      </form>
    </section>
  );
}
