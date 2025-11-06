"use client";  // 이 컴포넌트는 브라우저에서 동작하는 클라이언트 컴포넌트임을 선언

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter(); // 페이지 이동용 훅
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      // 임시 API 호출 (나중에 백엔드 연결)
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) {
        throw new Error("이메일 또는 비밀번호가 올바르지 않습니다.");
      }

      router.push("/"); // 로그인 성공 시 홈으로 이동
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="p-6">
      <h1 className="text-xl font-semibold mb-4 text-center">LOGIN</h1>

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
            <input type="checkbox" 
            id="remember" 
            className="h-4 w-4 accent-[#008CFF] cursor-pointer" 
            />
            <label htmlFor="remember" className="text-sm text-[#323232] cursor-pointer px-1">
              아이디 저장
            </label>
          </div>
          <Link href="/auth/forgot" className="text-sm text-[#323232] cursor-pointer px-1">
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

      <p className="text-sm text-start mt-4 text-[#646464]">
        아직 계정이 없으신가요?{" "}
        <Link href="/auth/signup" className="text-[#323232] hover:underline">
          회원가입
        </Link>
      </p>
      <div className="flex items-center mt-13 mb-6">
        <div className="flex-grow border-t border-[#959595]"></div>
        <span className="mx-3 text-[#959595] text-sm">SNS 계정으로 로그인</span>
        <div className="flex-grow border-t border-[#959595]"></div>
      </div>

      <button className="w-full">
        <img
          src="/images/kakao_login.png"
          alt="카카오 로그인"
          className="w-full max-w-[320px] mx-auto"
        />
      </button>
      <button className="w-full">
        <img
          src="/images/google_login.svg"
          alt="구글 로그인"
          className="w-full max-w-[320px] mx-auto"
        />
      </button>


    </section>
  );
}
