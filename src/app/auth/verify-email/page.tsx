"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { apiPost } from "@/lib/apiClient";

export default function VerifyEmailPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token");

  const [status, setStatus] = useState<"loading" | "ok" | "error">("loading");
  const [message, setMessage] = useState<string>("");

  useEffect(() => {
    if (!token) {
      setStatus("error");
      setMessage("유효하지 않은 요청입니다.");
      return;
    }

    async function verify() {
      try {
        const res = await apiPost("/api/auth/email/verify", { token });
        setStatus("ok");
        setMessage(
          (res && (res.message as string)) ||
            "이메일 인증이 완료되었습니다. 이제 로그인할 수 있어요."
        );
      } catch (err: any) {
        setStatus("error");
        setMessage(
          err.message || "인증에 실패했습니다. 링크가 만료되었을 수 있어요."
        );
      }
    }

    verify();
  }, [token]);

  return (
    <section className="flex min-h-screen flex-col items-center justify-center p-6">
      {status === "loading" && (
        <p className="text-lg text-[#323232]">이메일을 확인 중입니다...</p>
      )}
      {status === "ok" && (
        <>
          <p className="mb-2 text-lg font-semibold text-green-600">
            회원가입이 완료되었어요!
          </p>
          <p className="mb-4 text-sm text-[#646464]">
            {message || "이제 로그인 후 TripLog를 이용하실 수 있습니다."}
          </p>
          <button
            className="rounded-md bg-[#008CFF] px-4 py-2 text-white"
            onClick={() => router.push("/auth/login")}
          >
            로그인 하러 가기
          </button>
        </>
      )}

      {status === "error" && (
        <>
          <p className="mb-2 text-lg font-semibold text-red-600">{message}</p>
          <p className="mb-4 text-sm text-[#646464]">
            이미 인증된 이메일이라면 로그인에서 바로 다시 시도해 주세요.
          </p>
          <div className="flex gap-2">
            <button
              className="flex-1 rounded-md border border-[#008CFF] px-4 py-2 text-sm text-[#008CFF]"
              onClick={() => router.push("/auth/login")}
            >
              로그인 하러 가기
            </button>
            <button
              className="flex-1 rounded-md border border-[#959595] px-4 py-2 text-sm text-[#323232]"
              onClick={() => router.push("/auth/signup")}
            >
              회원가입 다시 하기
            </button>
          </div>
        </>
      )}

    </section>
  );
}
