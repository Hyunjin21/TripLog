import { NextRequest, NextResponse } from "next/server";

const API_BASE_URL = process.env.BACKEND_BASE_URL;

export async function GET(req: NextRequest) {
  if (!API_BASE_URL) {
    return NextResponse.json(
      { message: "BACKEND_BASE_URL이 설정되지 않았습니다." },
      { status: 500 },
    );
  }

  const url = req.nextUrl;
  const token = url.searchParams.get("token");
  const redirectParam = url.searchParams.get("redirect"); 

  if (!token) {
    // redirect가 있는 경우: JSON 대신 페이지로 보내기
    if (redirectParam) {
      const redirectUrl = new URL("/password/reset", url.origin);
      redirectUrl.searchParams.set("status", "missing-token");
      return NextResponse.redirect(redirectUrl);
    }

    // 일반 JSON 모드
    return NextResponse.json(
      { message: "token 쿼리 파라미터가 필요합니다." },
      { status: 400 },
    );
  }

  try {
    const backendUrl = new URL(
      `${API_BASE_URL}/api/auth/password-reset/verify-token`,
    );
    backendUrl.searchParams.set("token", token);

    const backendRes = await fetch(backendUrl.toString(), {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      cache: "no-store",
    });

    const text = await backendRes.text();
    let data: any = null;

    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
      }
    }

    // 이메일 링크로 들어온 경우: redirect 플로우
    if (redirectParam) {
      const isValid =
        backendRes.ok && (data === true || !!data?.valid);

      // 실제 화면은 /password/reset 으로 통일
      const finalPath =
        redirectParam === "/password/change"
          ? "/password/reset"
          : redirectParam || "/password/reset";

      const redirectUrl = new URL(finalPath, url.origin);

      // 토큰 유효하면 token만 붙여서 reset 페이지로, 유효하지 않으면 status=invalid 추가
      if (isValid) {
        redirectUrl.searchParams.set("token", token);
      } else {
        redirectUrl.searchParams.set("status", "invalid");
      }

      return NextResponse.redirect(redirectUrl);
    }

    return new NextResponse(text || "", {
      status: backendRes.status,
      headers: {
        "Content-Type":
          backendRes.headers.get("content-type") ?? "application/json",
      },
    });
  } catch (e) {
    console.error(
      "[GET /api/auth/password-reset/verify-token] proxy error:",
      e,
    );

    // redirect 플로우였다면, 에러도 페이지로 보내기
    const redirectParam = req.nextUrl.searchParams.get("redirect");
    if (redirectParam) {
      const errorUrl = new URL("/password/reset", req.nextUrl.origin);
      errorUrl.searchParams.set("status", "error");
      return NextResponse.redirect(errorUrl);
    }

    // 그 외에는 JSON 에러
    return NextResponse.json(
      {
        message:
          "비밀번호 재설정 토큰을 검증하는 중 오류가 발생했습니다.",
      },
      { status: 500 },
    );
  }
}
