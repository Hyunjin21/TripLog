// // src/app/auth/kakao/callback/page.tsx
// "use client";

// import { useEffect } from "react";
// import { useRouter, useSearchParams } from "next/navigation";

// export default function KakaoCallbackPage() {
//   const router = useRouter();
//   const searchParams = useSearchParams();

//   useEffect(() => {
//     const code = searchParams.get("code");
//     if (!code) {
//       console.error("카카오 인증 코드가 없습니다.");
//       router.replace("/auth/login");
//       return;
//     }

//     const doLogin = async () => {
//       try {
//         const redirectUri =
//           process.env.NEXT_PUBLIC_KAKAO_REDIRECT_URI ??
//           `${window.location.origin}/auth/kakao/callback`;

//         const res = await fetch(
//           `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/auth/social-login/kakao`,
//           {
//             method: "POST",
//             headers: { "Content-Type": "application/json" },
//             credentials: "include",
//             body: JSON.stringify({
//               authorizationCode: code,
//               redirectUri,
//             }),
//           }
//         );

//         if (!res.ok) {
//           console.error("소셜 로그인 실패", await res.text());
//           router.replace("/auth/login");
//           return;
//         }

//         if (typeof document !== "undefined") {
//           document.cookie = "isLoggedIn=true; path=/; max-age=86400";
//         }

//         router.replace("/");
//       } catch (e) {
//         console.error("카카오 로그인 중 오류", e);
//         router.replace("/auth/login");
//       }
//     };

//     doLogin();
//   }, [router, searchParams]);

//   return (
//     <div className="flex min-h-screen items-center justify-center">
//       <p className="text-sm text-gray-600">카카오 로그인 처리 중입니다...</p>
//     </div>
//   );
// }


// src/app/auth/kakao/callback/page.tsx
"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";

export default function KakaoCallbackPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const code = searchParams.get("code");
    if (!code) {
      console.error("카카오 인증 코드가 없습니다.");
      router.replace("/auth/login");
      return;
    }

    const doLogin = async () => {
      try {
        const redirectUri =
          process.env.NEXT_PUBLIC_KAKAO_REDIRECT_URI ??
          `${window.location.origin}/auth/kakao/callback`;

        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/auth/social-login/kakao`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({
              authorizationCode: code,
              redirectUri,
            }),
          }
        );

        if (!res.ok) {
          const text = await res.text();
          console.error("소셜 로그인 실패", text);

          try {
            const data = JSON.parse(text);

            // 🔹 백엔드에서 던지는 커스텀 에러 메시지 처리
            if (data.message === "KAKAO_EMAIL_NOT_PROVIDED") {
              alert(
                "카카오 계정에서 이메일 제공에 동의하지 않아 소셜 로그인을 진행할 수 없습니다.\n" +
                  "카카오 계정 설정에서 이메일을 등록·인증하고,\n" +
                  "동의 항목에서 이메일 제공에 동의한 뒤 다시 시도해주세요."
              );
            } else {
              alert("카카오 로그인에 실패했습니다. 잠시 후 다시 시도해주세요.");
            }
          } catch {
            // JSON이 아니면 그냥 일반 에러로 처리
            alert("카카오 로그인에 실패했습니다. 잠시 후 다시 시도해주세요.");
          }

          router.replace("/auth/login");
          return;
        }

        if (typeof document !== "undefined") {
          document.cookie = "isLoggedIn=true; path=/; max-age=86400";
        }

        router.replace("/");
      } catch (e) {
        console.error("카카오 로그인 중 오류", e);
        alert("카카오 로그인 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.");
        router.replace("/auth/login");
      }
    };

    doLogin();
  }, [router, searchParams]);

  return (
    <div className="flex min-h-screen items-center justify-center">
      <p className="text-sm text-gray-600">카카오 로그인 처리 중입니다...</p>
    </div>
  );
}
