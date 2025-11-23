import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "../../_utils/auth";

const API_BASE_URL = process.env.BACKEND_BASE_URL;

// 트립노트 초안 생성
export async function POST(req: NextRequest) {
  if (!API_BASE_URL) {
    return NextResponse.json(
      { message: "BACKEND_BASE_URL이 설정되지 않았습니다." },
      { status: 500 }
    );
  }

  const me = await getAuthUser(req);
  if (!me) {
    return NextResponse.json(
      { message: "로그인이 필요합니다." },
      { status: 401 }
    );
  }

  // tripId는 query를 우선 사용, 없으면 body.tripId를 사용
  const url = new URL(req.url);
  let tripIdStr = url.searchParams.get("tripId") ?? undefined;

  if (!tripIdStr) {
    try {
      const body = (await req.json()) as { tripId?: number | string };
      if (body.tripId != null) {
        tripIdStr = String(body.tripId);
      }
    } catch {
      // body가 없거나 JSON 파싱 실패 시 무시
    }
  }

  if (!tripIdStr) {
    return NextResponse.json(
      { message: "tripId는 필수입니다." },
      { status: 400 }
    );
  }

  const cookie = req.headers.get("cookie") ?? "";

  const headers: Record<string, string> = {
    "X-User-Id": String(me.id),
  };
  if (cookie) headers.cookie = cookie;

  const qs = new URLSearchParams();
  qs.set("tripId", tripIdStr);

  try {
    const backendRes = await fetch(
      `${API_BASE_URL}/api/trip-notes/draft?${qs.toString()}`,
      {
        method: "POST",
        headers,
      }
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
    console.error("POST /api/trip-notes/draft proxy error:", e);
    return NextResponse.json(
      { message: "백엔드와 통신에 실패했어요." },
      { status: 500 }
    );
  }
}
