import { NextRequest, NextResponse } from "next/server";

const API_BASE_URL = process.env.BACKEND_BASE_URL;

// 이메일에서 클릭하는 매직 링크용 GET
export async function GET(req: NextRequest) {
  const url = req.nextUrl;
  const token = url.searchParams.get("token");
  const redirectParam = url.searchParams.get("redirect"); 

  if (!token) {
    // 토큰 없으면 에러 상태로 verify-email 페이지로 보내기
    const errorUrl = new URL("/auth/verify-email", url.origin);
    errorUrl.searchParams.set("status", "error");
    errorUrl.searchParams.set(
      "message",
      "유효하지 않은 이메일 인증 요청입니다.",
    );
    return NextResponse.redirect(errorUrl);
  }

  const redirectUrl = new URL("/auth/verify-email", url.origin);
  redirectUrl.searchParams.set("token", token);
  if (redirectParam) {
    redirectUrl.searchParams.set("from", redirectParam);
  }

  return NextResponse.redirect(redirectUrl);
}

// 실제로 백엔드에 이메일 인증 확정 요청 보내는 POST
export async function POST(req: NextRequest) {
  if (!API_BASE_URL) {
    return NextResponse.json(
      { message: "BACKEND_BASE_URL이 설정되지 않았습니다." },
      { status: 500 },
    );
  }

  const body = await req.json(); // { token }

  const backendRes = await fetch(`${API_BASE_URL}/api/auth/email/verify`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const text = await backendRes.text();
  let data: any = null;

  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
    }
  }

  if (!backendRes.ok) {
    const message =
      (data && (data.message || data.error)) ||
      `이메일 인증 중 오류가 발생했습니다. (status: ${backendRes.status})`;
    return NextResponse.json({ message }, { status: backendRes.status });
  }

  return NextResponse.json(
    data ?? { message: "이메일 인증이 완료되었습니다." },
    { status: 200 },
  );
}
