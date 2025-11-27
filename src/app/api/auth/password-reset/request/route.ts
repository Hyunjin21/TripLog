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
    const body = await req.json(); // { email, redirect? }
    const { email, redirect } = body ?? {};

    if (!email) {
      return NextResponse.json(
        { message: "email 값이 필요합니다." },
        { status: 400 },
      );
    }

    const payload = {
      email,
      redirect: redirect ?? "/password/reset", // 기본값
    };

    const backendRes = await fetch(
      `${API_BASE_URL}/api/auth/password-reset/request`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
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
      "[POST /api/auth/password-reset/request] proxy error:",
      e,
    );
    return NextResponse.json(
      {
        message:
          "비밀번호 재설정 링크를 요청하는 중 오류가 발생했습니다.",
      },
      { status: 500 },
    );
  }
}
