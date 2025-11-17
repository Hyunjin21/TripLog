import { NextRequest, NextResponse } from "next/server";

const API_BASE_URL = process.env.BACKEND_BASE_URL;

export async function POST(req: NextRequest) {
  if (!API_BASE_URL) {
    return NextResponse.json(
      { message: "BACKEND_BASE_URL 가 설정되지 않았습니다." },
      { status: 500 }
    );
  }

  const cookie = req.headers.get("cookie") ?? "";

  const backendRes = await fetch(`${API_BASE_URL}/api/auth/logout`, {
    method: "POST",
    headers: {
      Cookie: cookie,
    },
  });

  // 백엔드 access_token 쿠키를 삭제하는 Set-Cookie 내려줌
  const setCookie = backendRes.headers.get("set-cookie");

  if (!backendRes.ok) {
    const res = NextResponse.json(
      { message: `로그아웃 중 오류가 발생했습니다. (status: ${backendRes.status})` },
      { status: backendRes.status }
    );

    // 에러 응답에도 Set-Cookie가 온다면 같이 실어 보내는게 안전
    if (setCookie) {
      res.headers.set("set-cookie", setCookie);
    }
    return res;
  }

  // 성공 응답 + 쿠키 삭제 전달
  const res = NextResponse.json({ ok: true }, { status: 200 });

  if (setCookie) {
    res.headers.set("set-cookie", setCookie);
  }

  return res;
}
