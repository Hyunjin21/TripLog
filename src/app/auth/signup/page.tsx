"use client";

import { useState, FormEvent } from "react";
import { apiPost } from "@/lib/apiClient";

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

  function isStrongPassword(pw: string) {
  // 8자 이상 + 영문 + 숫자 + 특수문자 하나 이상
  const regex =
    /^(?=.*[A-Za-z])(?=.*\d)(?=.*[!@#$%^&*()_\-+={}[\]|\\:;"'<>,.?/]).{8,}$/;
  return regex.test(pw);
}

  // 1) 회원가입 → /api/auth/signup
  async function handleSubmit(e: FormEvent) {
  e.preventDefault();
  setError(null);
  setInfoMessage(null);

  if (password !== confirmPassword) {
    setError("비밀번호가 일치하지 않습니다.");
    return;
  }

  if (!isStrongPassword(password)) {
    setError(
      "비밀번호는 8자 이상, 영문/숫자/특수문자를 모두 포함해야 합니다."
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
      "회원가입이 완료되었습니다.\n이메일로 전송된 인증 링크를 확인해 주세요."
    );
  } catch (err: any) {
    setError(err.message ?? "회원가입에 실패했습니다. 다시 시도해주세요.");
  } finally {
    setLoading(false);
  }
}


  // 2) 인증 메일 재발송 → /api/auth/email/resend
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
      setInfoMessage("인증 메일을 다시 발송했습니다. 메일함을 확인해 주세요.");
    } catch (err: any) {
      setError(err.message ?? "인증 메일 재발송에 실패했습니다.");
    } finally {
      setResendLoading(false);
    }
  }

  return (
    <section className="p-6">
      <h1 className="mb-4 text-center text-xl font-semibold">SIGN UP</h1>
      <hr className="my-7 border-t border-gray-300" />

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* 닉네임 */}
        <div className="space-y-1">
          <label className="text-sm font-medium">닉네임</label>
          <input
            type="text"
            value={nickname}
            onChange={(e) => setNickname(e.currentTarget.value)}
            className="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="별명을 입력해주세요"
            required
          />
        </div>

        {/* 이메일 */}
        <div className="space-y-1">
          <label className="text-sm font-medium">아이디(이메일)</label>
          <input
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.currentTarget.value);
              setSignupDone(false);
            }}
            className="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="이메일 주소를 입력해주세요."
            required
          />
        </div>

        {/* 비밀번호 */}
        <div className="space-y-1">
          <label className="text-sm font-medium">비밀번호</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.currentTarget.value)}
            className="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="비밀번호(영문 + 숫자 + 특수문자 포함 8자 이상)"
            required
          />
        </div>

        {/* 비밀번호 확인 */}
        <div className="space-y-1">
          <label className="text-sm font-medium">비밀번호 확인</label>
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.currentTarget.value)}
            className="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="비밀번호를 다시 입력해주세요"
            required
          />
        </div>

        {/* 에러/안내 메시지 */}
        {error && (
          <p className="whitespace-pre-line text-sm text-red-500">{error}</p>
        )}
        {infoMessage && (
          <p className="whitespace-pre-line text-sm text-green-600">
            {infoMessage}
          </p>
        )}

        {/* 회원가입 버튼 */}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-md bg-[#008CFF] px-4 py-2 font-semibold text-white disabled:opacity-50"
        >
          {loading ? "회원가입 중..." : "회원가입"}
        </button>
      </form>

      {/* 가입 완료 후에만 재발송 버튼 노출 */}
      {signupDone && (
        <div className="mt-4 flex items-center justify-between text-sm">
          <span className="text-[#646464]">인증 메일을 받지 못하셨나요?</span>
          <button
            type="button"
            onClick={handleResend}
            disabled={resendLoading}
            className="text-[#008CFF] underline disabled:opacity-50"
          >
            {resendLoading ? "재발송 중..." : "다시 보내기"}
          </button>
        </div>
      )}

      <p className="mt-4 text-start text-sm">
        이미 계정이 있으신가요?{" "}
        <a href="/auth/login" className="text-[#323232] hover:underline">
          로그인
        </a>
      </p>
    </section>
  );
}
