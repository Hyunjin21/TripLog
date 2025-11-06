"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";

export default function ForgotPage() {
    const router = useRouter(); // 페이지 이동용 훅

    const [email, setEmail] = useState("");
    const [ok, setOk] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e: FormEvent) {
        e.preventDefault();
        setError(null);
        setOk(null);

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            setError("올바른 이메일 형식이 아닙니다.");
            return;
        }

        setLoading(true);
        try {
            // 임시 API 호출 (나중에 백엔드 연결)
            const res = await fetch("/api/auth/forgot", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email }),
            });

            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.message || "요청을 처리하지 못햇습니다.");
            }
            setOk("재설정 링크를 이메일로 보냈어요. 메일함을 확인해 주세요!");
        }   catch (e: any) {
            setError(e.message || "알 수 없는 오류가 발생했습니다.");
        }   finally {
            setLoading(false);
        }
    }

    return (
      <section className="p-6">
        <h1 className="text-xl font-semibold mb-4 text-center text-[#646464]">PASSWORD</h1>
        <hr className="my-7 border-t border-[#959595]" />

        <p className="mt-2 mb-6 text-center text-sm text-[#323232] leading-relaxed">
          비밀번호를 찾고자 하는 아이디(이메일)를 입력해주세요 <br />
          비밀번호 재설정 링크를 보내드립니다
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.currentTarget.value)}
              className="mt-1 w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-[#008CFF]"
              placeholder="아이디"
              required
              autoComplete="email"
              aria-label="비밀번호 재설정 이메일 입력"
            />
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
          </div>  

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-md bg-[#008CFF] px-4 py-2 font-semibold text-white disabled:opacity-60"
          >
            {loading ? "전송 중..." : "비밀번호 재설정 링크 받기"}
          </button>

          
        </form>
        <p className="text-sm text-start mt-4 text-[#646464]">
              비밀번호가 기억나셨나요?{" "}
              <a href="/auth/login" className="text-[#323232] hover:underline">
                   로그인
              </a>
          </p>
   
      </section>    

  );
}
