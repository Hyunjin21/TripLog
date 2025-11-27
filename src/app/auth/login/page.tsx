"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { apiPost } from "@/lib/apiClient";



const KAKAO_AUTH_URL = (() => {
  const clientId = process.env.NEXT_PUBLIC_KAKAO_REST_API_KEY;
  const redirectUri = process.env.NEXT_PUBLIC_KAKAO_REDIRECT_URI;

  const params = new URLSearchParams({
    response_type: "code",
    client_id: clientId ?? "",
    redirect_uri: redirectUri ?? "",
    scope: "profile_nickname,account_email", // 🔹 이 줄 추가!
  });

  return `https://kauth.kakao.com/oauth/authorize?${params.toString()}`;
})();


export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      // 백엔드 로그인 호출
      const data = await apiPost("/api/auth/login", { email, password });

      if (!data || typeof data !== "object") {
        throw new Error("로그인 응답 형식이 올바르지 않습니다.");
      }

      if ("success" in data && data.success === false) {
        throw new Error(
          (data as any).message || "이메일 또는 비밀번호가 올바르지 않습니다."
        );
      }

      if (typeof document !== "undefined") {
        document.cookie = "isLoggedIn=true; path=/; max-age=86400"; // 1일 유지
      }


      // 백엔드 HttpOnly 쿠키로 토큰 내려줌
      router.push("/");
    } catch (err: any) {
      setError(err.message ?? "이메일 또는 비밀번호가 올바르지 않습니다.");
    } finally {
      setLoading(false);
    }
  }
  const handleKakaoLogin = () => {
  window.location.href = KAKAO_AUTH_URL;
};


  return (
    <section className="p-6">
      <h1 className="mb-4 text-center text-xl font-semibold">LOGIN</h1>

      <hr className="my-7 border-t border-[#959595]" />

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.currentTarget.value)}
            className="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-[#008CFF]"
            placeholder="아이디"
            required
          />
        </div>

        <div className="space-y-1">
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.currentTarget.value)}
            className="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-[#008CFF]"
            placeholder="비밀번호"
            required
          />
        </div>

        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center">
            <input
              type="checkbox"
              id="remember"
              className="h-4 w-4 cursor-pointer accent-[#008CFF]"
            />
            <label
              htmlFor="remember"
              className="cursor-pointer px-1 text-sm text-[#323232]"
            >
              아이디 저장
            </label>
          </div>
          <Link
            href="/auth/forgot"
            className="cursor-pointer px-1 text-sm text-[#323232]"
          >
            비밀번호 찾기
          </Link>
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-md bg-[#008CFF] px-4 py-2 font-semibold text-white disabled:opacity-50"
        >
          {loading ? "로그인 중..." : "로그인"}
        </button>
      </form>

      <p className="mt-4 text-start text-sm text-[#646464]">
        아직 계정이 없으신가요?{" "}
        <Link href="/auth/signup" className="text-[#323232] hover:underline">
          회원가입
        </Link>
      </p>

      <div className="mb-6 mt-13 flex items-center">
        <div className="flex-grow border-t border-[#959595]" />
        <span className="mx-3 text-sm text-[#959595]">SNS 계정으로 로그인</span>
        <div className="flex-grow border-t border-[#959595]" />
      </div>

      <button type="button" className="w-full" onClick={handleKakaoLogin}>
        <img
          src="/images/kakao_login.png"
          alt="카카오 로그인"
          className="mx-auto w-full max-w-[320px]"
        />
      </button>
      <button className="w-full">
        <img
          src="/images/google_login.svg"
          alt="구글 로그인"
          className="mx-auto w-full max-w-[320px]"
        />
      </button>
    </section>
  );
}
