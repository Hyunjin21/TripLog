"use client";

import { useState, FormEvent } from "react";
import { apiPost } from "@/lib/apiClient";
import Link from "next/link";

export default function SignupPage() {
  const [nickname, setNickname] = useState("");
  const [email, setEmail] = useState("");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [signupDone, setSignupDone] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  // 비밀번호 강도 체크: 8자 이상 + 영문 + 숫자 + 특수문자
  function isStrongPassword(pw: string) {
    const regex =
      /^(?=.*[A-Za-z])(?=.*\d)(?=.*[!@#$%^&*()_\-+={}[\]|\\:;"'<>,.?/]).{8,}$/;
    return regex.test(pw);
  }

  // 회원가입
  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setInfoMessage(null);

    // 비밀번호 동일성 체크
    if (password !== confirmPassword) {
      setError("비밀번호가 일치하지 않습니다.");
      return;
    }

    // 비밀번호 강도 체크
    if (!isStrongPassword(password)) {
      setError(
        "비밀번호는 8자 이상, 영문/숫자/특수문자를 모두 포함해야 합니다.",
      );
      return;
    }

    setLoading(true);
    try {
      await apiPost("/api/auth/signup", {
        email,
        password,
        nickname,
        provider: "LOCAL",
      });

      setSignupDone(true);
      setInfoMessage(
        "회원가입이 완료되었습니다.\n이메일로 전송된 인증 링크를 확인해 주세요.",
      );
    } catch (err: any) {
      setError(err.message ?? "회원가입에 실패했습니다. 다시 시도해 주세요.");
    } finally {
      setLoading(false);
    }
  }

  // 인증 메일 재발송
  async function handleResend() {
    setError(null);
    setInfoMessage(null);

    if (!email) {
      setError("이메일을 먼저 입력해 주세요.");
      return;
    }

    setResendLoading(true);
    try {
      await apiPost("/api/auth/email/resend", { email });
      setInfoMessage(
        "인증 메일을 다시 발송했습니다.\n메일함(스팸함 포함)을 확인해 주세요.",
      );
    } catch (err: any) {
      setError(err.message ?? "인증 메일 재발송에 실패했습니다.");
    } finally {
      setResendLoading(false);
    }
  }

  return (
    <section className="animate-fade-in-up rounded-0 sm:rounded-[20px] bg-white p-8 sm:shadow-xl ring-1 ring-black/5 md:p-10">
      {/* 상단 타이틀 */}
      <div className="mb-8 text-center">
        <h1 className="text-2xl font-bold text-[#323232]">회원가입</h1>
        <p className="mt-2 text-sm text-[#646464]">
          나만의 여행 기록을 지금부터 시작해보세요
        </p>
      </div>

      {/* 회원가입 완료 상태 */}
      {signupDone ? (
        <div className="py-8 text-center">
          {/* 체크 아이콘 동그라미 */}
          <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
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

          <h3 className="mb-2 text-lg font-bold text-[#323232]">
            메일함을 확인해주세요
          </h3>
          <p className="mb-6 whitespace-pre-line text-sm text-[#646464]">
            {infoMessage ??
              "회원가입이 완료되었습니다.\n이메일로 전송된 인증 링크를 확인해 주세요."}
          </p>

          {/* 인증 메일 재발송 버튼 */}
          <button
            type="button"
            onClick={handleResend}
            disabled={resendLoading}
            className="cursor-pointer text-sm text-[#008CFF] underline hover:text-[#0070CC] disabled:opacity-50"
          >
            {resendLoading ? "전송 중..." : "인증 메일 다시 보내기"}
          </button>

          {/* 로그인 페이지 이동 버튼 */}
          <div className="mt-8">
            <Link
              href="/auth/login"
              className="block h-[50px] w-full cursor-pointer rounded-[10px] bg-[#F5F5F5] text-center text-sm font-bold text-[#323232] leading-[50px] transition-colors hover:bg-[#E5E5E5]"
            >
              로그인 페이지로 이동
            </Link>
          </div>
        </div>
      ) : (
        // 회원가입 폼 상태
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* 닉네임 */}
          <div className="space-y-1">
            <label className="text-sm font-medium text-[#323232]">
              닉네임
            </label>
            <input
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.currentTarget.value)}
              className="mt-2 h-[48px] w-full rounded-[10px] border border-[#E5E5E5] px-4 outline-none transition-all focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/20"
              placeholder="별명을 입력해주세요"
              required
            />
          </div>

          {/* 이메일 */}
          <div className="space-y-1">
            <label className="text-sm font-medium text-[#323232]">
              아이디(이메일)
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.currentTarget.value);
                setSignupDone(false);
                setInfoMessage(null);
              }}
              className="mt-2 h-[48px] w-full rounded-[10px] border border-[#E5E5E5] px-4 outline-none transition-all focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/20"
              placeholder="example@email.com"
              required
            />
          </div>

          {/* 비밀번호 */}
          <div className="space-y-1">
            <label className="text-sm font-medium text-[#323232]">
              비밀번호
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.currentTarget.value)}
              className="mt-2 h-[48px] w-full rounded-[10px] border border-[#E5E5E5] px-4 outline-none transition-all focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/20"
              placeholder="비밀번호(영문 + 숫자 + 특수문자 포함 8자 이상)"
              required
            />
          </div>

          {/* 비밀번호 확인 */}
          <div className="space-y-1">
            <label className="text-sm font-medium text-[#323232]">
              비밀번호 확인
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.currentTarget.value)}
              className="mt-2 h-[48px] w-full rounded-[10px] border border-[#E5E5E5] px-4 outline-none transition-all focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/20"
              placeholder="비밀번호를 다시 입력해주세요"
              required
            />
          </div>

          {/* 에러/안내 메시지 */}
          {error && (
            <div className="rounded-[8px] bg-red-50 p-3 text-center text-sm text-red-500">
              {error}
            </div>
          )}

          {infoMessage && (
            <div className="rounded-[8px] bg-green-50 p-3 text-center text-sm text-green-600">
              {infoMessage}
            </div>
          )}

          {/* 회원가입 버튼 */}
          <button
            type="submit"
            disabled={loading}
            className="cursor-pointer h-[50px] w-full rounded-[10px] bg-[#008CFF] text-base font-bold text-white shadow-md transition-all hover:bg-[#0070CC] active:scale-[0.98] disabled:opacity-50"
          >
            {loading ? "회원가입 중..." : "회원가입"}
          </button>

          {/* 로그인 안내 */}
          <div className="mt-4 text-center text-sm text-[#646464]">
            이미 계정이 있으신가요?{" "}
            <Link
              href="/auth/login"
              className="font-bold text-[#008CFF] hover:underline"
            >
              로그인
            </Link>
          </div>
        </form>
      )}
    </section>
  );
}
