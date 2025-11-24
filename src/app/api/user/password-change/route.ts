import { NextRequest, NextResponse } from "next/server";

const API_BASE_URL = process.env.BACKEND_BASE_URL;

export async function POST(req: NextRequest) {
  if (!API_BASE_URL) {
    return NextResponse.json(
      { message: "BACKEND_BASE_URL 가 설정되지 않았습니다." },
      { status: 500 }
    );
  }

  // 로그인 사용자의 비밀번호 변경 확인 메일 요청
  const backendRes = await fetch(`${API_BASE_URL}/api/user/password-change`, {
    method: "POST",
    headers: {
      cookie: req.headers.get("cookie") ?? "",
      "Content-Type": "application/json",
    },
    credentials: "include",
  });

  const text = await backendRes.text();
  let data: any = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      // JSON 아니면 그냥 넘어감
    }
  }

  if (!backendRes.ok) {
    const message =
      (data && (data.message || data.error)) ||
      "비밀번호 변경 메일 요청에 실패했습니다.";

    return NextResponse.json(
      { message },
      { status: backendRes.status }
    );
  }

  return NextResponse.json(
    data ?? { message: "비밀번호 변경 확인 메일을 발송했습니다." },
    { status: backendRes.status }
  );
}
