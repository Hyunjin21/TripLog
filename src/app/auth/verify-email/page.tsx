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
      setMessage("유효하지 않은 요청입니다.\n다시 회원가입을 진행해 주세요.");
      return;
    }

    async function verify() {
      try {
        const res = await apiPost("/api/auth/email/verify", { token });

        setStatus("ok");
        setMessage(
          (res && (res.message as string)) ||
            "이메일 인증이 완료되었어요.\n이제 로그인 후 TripLog를 이용하실 수 있습니다.",
        );
      } catch (err: any) {
        setStatus("error");
        setMessage(
          err?.message ||
            "인증에 실패했습니다.\n링크가 만료되었거나 이미 사용된 링크일 수 있어요.",
        );
      }
    }

    verify();
  }, [token]);

  return (
    <section className="animate-fade-in-up rounded-0 sm:rounded-[20px] bg-white text-center p-8 sm:shadow-xl ring-1 ring-black/5 md:p-10">
      {/* 로딩 상태 */}
      {status === "loading" && (
        <div className="flex flex-col items-center">
          <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-[#008CFF] border-t-transparent" />
          <h2 className="mb-2 text-xl font-bold text-[#323232]">
            이메일을 확인하고 있어요
          </h2>
          <p className="text-sm text-[#646464]">
            잠시만 기다려 주세요. 인증 링크를 검증 중입니다.
          </p>
        </div>
      )}

      {/* 성공 상태 */}
      {status === "ok" && (
        <div className="flex flex-col items-center">
          <div className="mb-4 rounded-full bg-green-100 p-4 text-green-500">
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
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>

          <h2 className="mb-2 text-xl font-bold text-[#323232]">
            이메일 인증이 완료되었어요!
          </h2>
          <p className="mb-4 whitespace-pre-line text-sm text-[#646464]">
            {message ||
              "이메일 인증이 완료되었어요.\n이제 로그인 후 TripLog를 이용하실 수 있습니다."}
          </p>

          <button
            type="button"
            onClick={() => router.push("/auth/login")}
            className="mt-2 h-[48px] w-full cursor-pointer rounded-[10px] bg-[#008CFF] text-sm font-bold text-white shadow-md transition-all hover:bg-[#0070CC] active:scale-[0.98]"
          >
            로그인 하러 가기
          </button>
        </div>
      )}

      {/* 실패 상태 */}
      {status === "error" && (
        <div className="flex flex-col items-center">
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
            이메일 인증에 실패했어요
          </h2>
          <p className="mb-6 whitespace-pre-line text-sm text-[#646464]">
            {message}
          </p>

          <div className="flex w-full gap-3">
            <button
              type="button"
              onClick={() => router.push("/auth/login")}
              className="flex-1 h-[48px] cursor-pointer rounded-[10px] border border-[#008CFF] text-sm font-bold text-[#008CFF] transition-colors hover:bg-[#F0F7FF]"
            >
              로그인
            </button>
            <button
              type="button"
              onClick={() => router.push("/auth/signup")}
              className="flex-1 h-[48px] cursor-pointer rounded-[10px] bg-[#F5F5F5] text-sm font-bold text-[#323232] transition-colors hover:bg-[#E5E5E5]"
            >
              회원가입
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
