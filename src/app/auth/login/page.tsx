"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { apiPost } from "@/lib/apiClient";

// 카카오 OAuth URL
const KAKAO_AUTH_URL = (() => {
  const clientId = process.env.NEXT_PUBLIC_KAKAO_REST_API_KEY;
  const redirectUri = process.env.NEXT_PUBLIC_KAKAO_REDIRECT_URI;

  const params = new URLSearchParams({
    response_type: "code",
    client_id: clientId ?? "",
    redirect_uri: redirectUri ?? "",
    scope: "profile_nickname,account_email",
  });

  return `https://kauth.kakao.com/oauth/authorize?${params.toString()}`;
})();

// 에러 코드 매핑
const LOGIN_ERROR_MESSAGES: Record<string, string> = {
  INVALID_PASSWORD: "비밀번호가 올바르지 않습니다.",
  USER_NOT_FOUND: "가입되지 않은 이메일입니다.",
  EMAIL_NOT_FOUND: "가입되지 않은 이메일입니다.",
  EMAIL_NOT_VERIFIED: "이메일 인증이 완료되지 않았습니다.",
  USER_INACTIVE: "비활성화된 계정입니다.",
};

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const data = await apiPost("/api/auth/login", { email, password });

      if (!data || typeof data !== "object") {
        throw new Error("응답 형식 오류");
      }

      // 백엔드에서 { success: false, code: "..." } 같은 형식 내려오는 경우 처리
      if ("success" in data && (data as any).success === false) {
        const rawCode = (data as any).code || (data as any).message || "";
        throw new Error(
          LOGIN_ERROR_MESSAGES[rawCode] || "로그인 정보가 올바르지 않습니다.",
        );
      }

      // 로그인 성공 → 프런트 쪽 힌트용 쿠키 설정
      if (typeof document !== "undefined") {
        document.cookie = "isLoggedIn=true; path=/; max-age=86400"; // 1일 유지
      }

      // 홈으로 이동 (SSR 헤더가 쿠키 보고 닉네임 렌더)
      router.push("/");
    } catch (err: any) {
      const raw = err?.message ?? "";
      let msg = "이메일 또는 비밀번호를 확인해주세요.";

      if (LOGIN_ERROR_MESSAGES[raw]) {
        msg = LOGIN_ERROR_MESSAGES[raw];
      } else if (raw.includes("NOT_FOUND")) {
        msg = "가입되지 않은 계정입니다.";
      } else if (raw.includes("INVALID")) {
        msg = "비밀번호가 틀렸습니다.";
      }

      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  // 카카오 로그인 핸들러
  const handleKakaoLogin = () => {
    window.location.href = KAKAO_AUTH_URL;
  };

  return (
    <section className="animate-fade-in-up rounded-0 sm:rounded-[20px] bg-white p-8 sm:shadow-xl ring-1 ring-black/5 md:p-10">
      {/* 상단 타이틀 */}
      <div className="mb-8 text-center">
        <h1 className="text-2xl font-bold text-[#323232]">로그인</h1>
        <p className="mt-2 text-sm text-[#646464]">
          TripLog에 오신 것을 환영합니다
        </p>
      </div>

      {/* 로그인 폼 */}
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* 이메일 */}
        <div className="space-y-1">
          <label className="text-sm font-medium text-[#323232]">아이디</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.currentTarget.value)}
            className="mt-2 h-[48px] w-full rounded-[10px] border border-[#E5E5E5] px-4 outline-none transition-all focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/20"
            placeholder="example@email.com"
            required
          />
        </div>

        {/* 비밀번호 */}
        <div className="space-y-1">
          <div className="flex items-end justify-between">
            <label className="text-sm font-medium text-[#323232]">
              비밀번호
            </label>
            <Link
              href="/auth/forgot"
              className="text-xs font-medium text-[#008CFF] hover:underline"
            >
              비밀번호를 잊으셨나요?
            </Link>
          </div>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.currentTarget.value)}
            className="mt-2 h-[48px] w-full rounded-[10px] border border-[#E5E5E5] px-4 outline-none transition-all focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/20"
            placeholder="비밀번호 입력"
            required
          />
        </div>

        {/* 에러 메시지 박스 */}
        {error && (
          <div className="rounded-[8px] bg-red-50 p-3 text-center text-sm text-red-500">
            {error}
          </div>
        )}

        {/* 로그인 버튼 */}
        <button
          type="submit"
          disabled={loading}
          className="cursor-pointer h-[50px] w-full rounded-[10px] bg-[#008CFF] text-base font-bold text-white shadow-md transition-all hover:bg-[#0070CC] active:scale-[0.98] disabled:opacity-50"
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24">
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                  fill="none"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              로그인 중...
            </span>
          ) : (
            "로그인"
          )}
        </button>
      </form>

      {/* SNS 로그인 구분선 */}
      <div className="relative my-8">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-[#E5E5E5]" />
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="bg-white px-2 text-[#959595]">또는</span>
        </div>
      </div>

      {/* SNS 로그인 버튼들 */}
      <div className="space-y-3">
        {/* 카카오 로그인 */}
        <button
          type="button"
          className="cursor-pointer flex h-[50px] w-full items-center justify-center rounded-[12px] bg-[#FEE500] text-sm font-medium text-[#000000] transition-colors font-apple-sd"
          onClick={handleKakaoLogin}
        >
          <img
            src="/images/KakaoIcon.png"
            alt="카카오 아이콘"
            className="mr-2 h-5 object-contain"
          />
          카카오로 시작하기
        </button>

        {/* 구글 로그인 */}
        <button
          type="button"
          className="cursor-pointer flex h-[50px] w-full items-center justify-center rounded-[12px] border border-[#747775] bg-white text-sm font-medium text-[#323232] transition-colors font-roboto"
        >
          <img
            src="/images/GoogleIcon.png"
            alt="구글 아이콘"
            className="mr-2 h-5 object-contain"
          />
          Google로 시작하기
        </button>
      </div>

      {/* 회원가입 안내 */}
      <div className="mt-8 text-center text-sm text-[#646464]">
        아직 회원이 아니신가요?{" "}
        <Link
          href="/auth/signup"
          className="font-bold text-[#008CFF] hover:underline"
        >
          회원가입
        </Link>
      </div>
    </section>
  );
}
