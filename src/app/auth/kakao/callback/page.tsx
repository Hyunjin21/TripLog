"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function KakaoCallbackPage() {
    const router = useRouter();

    useEffect(() => {
        const doLogin = async () => {
            try {
                const url = new URL(window.location.href);
                const code = url.searchParams.get("code");

                if (!code) {
                    alert("카카오 인가 코드가 없습니다. 다시 로그인해 주세요.");
                    router.replace("/auth/login");
                    return;
                }

                const redirectUri = `${window.location.origin}/auth/kakao/callback`;

                const res = await fetch("/api/auth/social-login/kakao", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        authorizationCode: code,
                        redirectUri,
                    }),
                    credentials: "include", // same-origin 이지만 습관처럼 넣어두기
                });

                if (!res.ok) {
                    const text = await res.text().catch(() => "");
                    console.error(
                        "[KakaoCallback] social-login/kakao 실패:",
                        res.status,
                        text
                    );
                    throw new Error(`social-login/kakao failed: ${res.status}`);
                }

                // 로컬 로그인과 동일하게 힌트 쿠키
                if (typeof document !== "undefined") {
                    document.cookie = "isLoggedIn=true; path=/; max-age=86400";
                }

                // 전체 새로고침 or 라우터 이동 (둘 다 okay)
                window.location.href = "/"; // router.replace("/") 써도 됨
            } catch (e) {
                console.error("[KakaoCallback] 카카오 로그인 실패:", e);
                alert("카카오 로그인 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.");
                router.replace("/auth/login");
            }
        };

        doLogin();
    }, [router]);

    return (
        <div
            style={{
                minHeight: "100vh",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "18px",
                color: "white",
            }}
        >
            카카오 로그인 처리 중입니다...
        </div>
    );
}