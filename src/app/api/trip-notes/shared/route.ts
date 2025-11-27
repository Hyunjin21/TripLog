import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "../../_utils/auth";

const API_BASE_URL = process.env.BACKEND_BASE_URL;

// 공유된 트립노트 목록 조회
export async function GET(req: NextRequest) {
  if (!API_BASE_URL) {
    return NextResponse.json(
      { message: "BACKEND_BASE_URL이 설정되지 않았습니다." },
      { status: 500 },
    );
  }

  const me = await getAuthUser(req);
  if (!me) {
    return NextResponse.json(
      { message: "로그인이 필요합니다." },
      { status: 401 },
    );
  }

  const search = req.nextUrl.searchParams;
  const qs = new URLSearchParams(search);

  const cookie = req.headers.get("cookie") ?? "";

  const headers: Record<string, string> = {
    "X-User-Id": String(me.id),
  };
  if (cookie) headers.cookie = cookie;

  try {
    const backendRes = await fetch(
      `${API_BASE_URL}/api/trip-notes/shared?${qs.toString()}`,
      {
        method: "GET",
        headers,
      },
    );

    const text = await backendRes.text();
    let json: unknown = null;
    try {
      json = text ? JSON.parse(text) : null;
    } catch {
      json = text;
    }

    return NextResponse.json(json, { status: backendRes.status });
  } catch (e) {
    console.error("GET /api/trip-notes/shared proxy error:", e);
    return NextResponse.json(
      { message: "백엔드와 통신에 실패했어요." },
      { status: 500 },
    );
  }
}
