"use client"

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";

export default function SignupPage() {
    const router = useRouter(); // 페이지 이동용 훅
    const [nickname, setNickname] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e: FormEvent) {
        e.preventDefault();
        setError(null);
        
        if (password !== confirmPassword) {
            setError("비밀번호가 일치하지 않습니다.");
            return;
        }

        if (password.length < 8) {
            setError("비밀번호는 최소 8자 이상이어야 합니다.");
            return;
        }

        setLoading(true);
        try {
            // 임시 API 호출 (나중에 백엔드 연결)
            const res = await fetch("/api/auth/signup", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ nickname, email, password }),
            });

            if (!res.ok) {
                const msg = await res.text();
                throw new Error(msg || "회원가입에 실패했습니다. 다시 시도해주세요.");
            }

            router.push("/auth/login"); // 회원가입 성공 시 로그인 페이지로 이동
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <section className="p-6">
            <h1 className="text-xl font-semibold mb-4 text-center">SIGN UP</h1>
            <hr className="my-7 border-t border-gray-300" />

            <form onSubmit={handleSubmit} className="space-y-4">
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

                <div className="space-y-1">
                    <label className="text-sm font-medium">아이디(이메일)</label>
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.currentTarget.value)}
                        className="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="이메일 주소를 입력해주세요."
                        required
                    />
                </div>

                <div className="space-y-1">
                    <label className="text-sm font-medium">비밀번호</label>
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.currentTarget.value)}
                        className="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="비밀번호를 입력해주세요.(영어+숫자 8자 이상)"
                        required
                    />
                </div>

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

                {error && <p className="text-red-500 text-sm">{error}</p>}

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-[#008CFF] text-white rounded-md px-4 py-2 font-semibold disabled:opacity-50"
                >
                    {loading ? "회원가입 중..." : "회원가입"}
                </button>
            </form>

            <p className="text-sm text-start mt-4">
                이미 계정이 있으신가요?{" "}
                <a href="/auth/login" className="text-[#323232] hover:underline">
                     로그인
                </a>
            </p>


        </section>
    )
}