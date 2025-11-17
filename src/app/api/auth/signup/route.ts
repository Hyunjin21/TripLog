import { NextRequest, NextResponse } from "next/server";

const API_BASE_URL = process.env.BACKEND_BASE_URL;

export async function POST(req: NextRequest) {
  if (!API_BASE_URL) {
    return NextResponse.json(
      { message: "BACKEND_BASE_URL 가 설정되지 않았습니다." },
      { status: 500 }
    );
  }

  const body = await req.json(); // { email, password, nickname, provider }

  const backendRes = await fetch(`${API_BASE_URL}/api/auth/signup`, {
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
      `회원가입 중 오류가 발생했습니다. (status: ${backendRes.status})`;
    return NextResponse.json({ message }, { status: backendRes.status });
  }

  return NextResponse.json(data ?? { ok: true }, { status: backendRes.status });
}
