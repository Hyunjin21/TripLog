import { NextRequest, NextResponse } from "next/server";

const API_BASE_URL = process.env.BACKEND_BASE_URL;

export async function GET(req: NextRequest) {
  if (!API_BASE_URL) {
    return NextResponse.json(
      { message: "BACKEND_BASE_URL 가 설정되지 않았습니다." },
      { status: 500 }
    );
  }

  // 쿠키 백엔드에 그대로 전달
  const cookie = req.headers.get("cookie") ?? "";

  const backendRes = await fetch(`${API_BASE_URL}/api/user`, {
    method: "GET",
    headers: {
      Cookie: cookie,
      Accept: "application/json",
    },
  });

  const text = await backendRes.text();
  let data: any = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!backendRes.ok) {
    const message =
      (data && (data.message || data.error)) ||
      `내 정보 조회 중 오류가 발생했습니다. (status: ${backendRes.status})`;
    return NextResponse.json({ message }, { status: backendRes.status });
  }

  return NextResponse.json(data, { status: 200 });
}

// 닉네임 변경 (PATCH /api/user)
export async function PATCH(req: NextRequest) {
  if (!API_BASE_URL) {
    return NextResponse.json(
      { message: "BACKEND_BASE_URL 가 설정되지 않았습니다." },
      { status: 500 }
    );
  }

  const cookie = req.headers.get("cookie") ?? "";
  const body = await req.json();

  const backendRes = await fetch(`${API_BASE_URL}/api/user`, {
    method: "PATCH",
    headers: {
      Cookie: cookie,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(body),
  });

  const text = await backendRes.text();
  let data: any = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!backendRes.ok) {
    const message =
      (data && (data.message || data.error)) ||
      `닉네임 변경 중 오류가 발생했습니다. (status: ${backendRes.status})`;
    return NextResponse.json({ message }, { status: backendRes.status });
  }

  return new NextResponse(null, { status: backendRes.status });
}

// 회원탈퇴 (DELETE /api/user)
export async function DELETE(req: NextRequest) {
  if (!API_BASE_URL) {
    return NextResponse.json(
      { message: "BACKEND_BASE_URL 가 설정되지 않았습니다." },
      { status: 500 }
    );
  }

  const cookie = req.headers.get("cookie") ?? "";

  const backendRes = await fetch(`${API_BASE_URL}/api/user`, {
    method: "DELETE",
    headers: {
      Cookie: cookie,
      Accept: "application/json",
    },
  });

  const text = await backendRes.text();
  let data: any = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!backendRes.ok) {
    const message =
      (data && (data.message || data.error)) ||
      `회원탈퇴 중 오류가 발생했습니다. (status: ${backendRes.status})`;
    return NextResponse.json({ message }, { status: backendRes.status });
  }

  return new NextResponse(null, { status: backendRes.status });
}
