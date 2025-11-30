"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import { apiPost } from "@/lib/apiClient";

export default function ForgotPage() {
  const [email, setEmail] = useState("");
  const [ok, setOk] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setOk(null);

    // 이메일 형식 검증
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("올바른 이메일 형식이 아닙니다.");
      return;
    }

    setLoading(true);
    try {
      // 비밀번호 재설정 요청 API 호출
      await apiPost("/api/auth/password-reset/request", {
        email,
        redirect: "/password/reset",
      });

      setOk(
        "비밀번호 재설정 링크를 이메일로 보냈습니다.\n메일함(스팸함 포함)을 확인해 주세요.",
      );
    } catch (e: any) {
      console.error("[ForgotPage] password-reset/request 실패:", e);
      setError(e?.message || "요청을 처리하지 못했습니다.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="animate-fade-in-up rounded-0 sm:rounded-[20px] bg-white p-8 sm:shadow-xl ring-1 ring-black/5 md:p-10">
      {/* 상단 타이틀 */}
      <div className="mb-8 text-center">
        <h1 className="text-2xl font-bold text-[#323232]">비밀번호 찾기</h1>
        <p className="mt-2 text-sm text-[#646464]">
          가입한 이메일 주소를 입력해 주세요
        </p>
      </div>

      {/* 폼 영역 */}
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-1">
          <label className="text-sm font-medium text-[#323232]">아이디</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.currentTarget.value)}
            className="mt-2 h-[48px] w-full rounded-[10px] border border-[#E5E5E5] px-4 outline-none transition-all focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/20"
            placeholder="example@email.com"
            required
            autoComplete="email"
            aria-label="비밀번호 재설정 이메일 입력"
          />
        </div>

        {/* 에러/성공 메시지 */}
        {error && (
          <div className="rounded-[8px] bg-red-50 p-3 text-center text-sm text-red-500">
            {error}
          </div>
        )}
        {ok && (
          <div className="rounded-[8px] bg-green-50 p-3 text-center text-sm text-green-600 whitespace-pre-line">
            {ok}
          </div>
        )}

        {/* 전송 버튼 */}
        <button
          type="submit"
          disabled={loading}
          className="cursor-pointer h-[50px] w-full rounded-[10px] bg-[#008CFF] text-base font-bold text-white shadow-md transition-all hover:bg-[#0070CC] active:scale-[0.98] disabled:opacity-50"
        >
          {loading ? "전송 중..." : "재설정 링크 받기"}
        </button>
      </form>

      {/* 로그인으로 돌아가기 */}
      <div className="mt-6 text-center">
        <Link
          href="/auth/login"
          className="text-sm font-bold text-[#646464] hover:text-[#008CFF]"
        >
          ← 로그인으로 돌아가기
        </Link>
      </div>
    </section>
  );
}
