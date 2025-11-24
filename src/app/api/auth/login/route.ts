import { NextRequest, NextResponse } from "next/server";

const API_BASE_URL = process.env.BACKEND_BASE_URL;

// 로그인 에러 코드 → 한글 메시지 매핑
function mapLoginErrorMessage(data: any, status: number): string {
  const rawCode =
    (data && (data.code || data.error || data.message)) || "";

  if (typeof rawCode === "string") {
    switch (rawCode) {
      case "INVALID_PASSWORD":
        return "비밀번호가 올바르지 않습니다.";
      case "USER_NOT_FOUND":
      case "EMAIL_NOT_FOUND":
        return "가입되지 않은 이메일입니다.";
      case "USER_INACTIVE":
        return "비활성화된 계정입니다. 관리자에게 문의해 주세요.";
      default:
        break;
    }
  }

  // 코드가 없지만 401이라면
  if (status === 401) {
    return "이메일 또는 비밀번호가 올바르지 않습니다.";
  }

  // 그 외 기타 에러
  return `로그인 중 오류가 발생했습니다. (status: ${status})`;
}

export async function POST(req: NextRequest) {
  if (!API_BASE_URL) {
    return NextResponse.json(
      { message: "BACKEND_BASE_URL 가 설정되지 않았습니다." },
      { status: 500 },
    );
  }

  const body = await req.json(); // { email, password }

  const backendRes = await fetch(`${API_BASE_URL}/api/auth/login`, {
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
      // JSON 파싱 실패 시 data는 null 유지
    }
  }

  const setCookie = backendRes.headers.get("set-cookie");

  if (!backendRes.ok) {
    // 한글 메시지로 변환
    const message = mapLoginErrorMessage(data, backendRes.status);

    const res = NextResponse.json({ message }, { status: backendRes.status });
    if (setCookie) {
      res.headers.set("set-cookie", setCookie);
    }
    return res;
  }

  const res = NextResponse.json(data ?? {}, { status: backendRes.status });
  if (setCookie) {
    res.headers.set("set-cookie", setCookie); // access_token 쿠키 전달
  }
  return res;
}
