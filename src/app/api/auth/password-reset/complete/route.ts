import { NextRequest, NextResponse } from "next/server";

const API_BASE_URL = process.env.BACKEND_BASE_URL;

export async function POST(req: NextRequest) {
  if (!API_BASE_URL) {
    return NextResponse.json(
      { message: "BACKEND_BASE_URL이 설정되지 않았습니다." },
      { status: 500 },
    );
  }

  try {
    const body = await req.json(); // { token, newPassword }
    const { token, newPassword } = body ?? {};

    if (!token || !newPassword) {
      return NextResponse.json(
        { message: "token과 newPassword가 모두 필요합니다." },
        { status: 400 },
      );
    }

    const backendRes = await fetch(
      `${API_BASE_URL}/api/auth/password-reset/complete`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ token, newPassword }),
      },
    );

    const text = await backendRes.text();

    return new NextResponse(text || "", {
      status: backendRes.status,
      headers: {
        "Content-Type":
          backendRes.headers.get("content-type") ?? "application/json",
      },
    });
  } catch (e) {
    console.error(
      "[POST /api/auth/password-reset/complete] proxy error:",
      e,
    );
    return NextResponse.json(
      {
        message:
          "비밀번호를 변경하는 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.",
      },
      { status: 500 },
    );
  }
}
