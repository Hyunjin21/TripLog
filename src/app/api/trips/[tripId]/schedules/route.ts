import { NextRequest, NextResponse } from "next/server";

const API_BASE_URL = process.env.BACKEND_BASE_URL;

async function getAuthUser(req: NextRequest) {
  if (!API_BASE_URL) {
    console.log("[getAuthUser] ❌ API_BASE_URL 없음");
    return null;
  }

  const cookie = req.headers.get("cookie") ?? "";
  console.log("[getAuthUser] cookie header =", cookie);

  if (!cookie) {
    console.log("[getAuthUser] ❌ 요청에 쿠키 없음");
    return null;
  }

  try {
    const res = await fetch(`${API_BASE_URL}/api/user`, {
      method: "GET",
      headers: { cookie },
      cache: "no-store",
    });

    console.log("[getAuthUser] /api/user status =", res.status);

    const text = await res.text();
    console.log("[getAuthUser] /api/user body =", text);

    if (!res.ok) {
      console.log("[getAuthUser] ❌ /api/user 응답이 ok 아님");
      return null;
    }

    const me = text ? JSON.parse(text) : null;
    console.log("[getAuthUser] ✅ me =", me);
    return me as { id: number; email: string; nickname: string };
  } catch (e) {
    console.log("[getAuthUser] ❌ /api/user 호출 중 에러", e);
    return null;
  }
}

function buildAuthHeaders(req: NextRequest, me: { id: number }) {
  const cookie = req.headers.get("cookie") ?? "";
  return {
    cookie,
    "X-User-Id": String(me.id),
  };
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ tripId: string }> }
) {
  if (!API_BASE_URL) {
    return NextResponse.json(
      { message: "BACKEND_BASE_URL이 설정되지 않았습니다." },
      { status: 500 }
    );
  }

  const { tripId } = await params;

  const me = await getAuthUser(req);
  if (!me) return NextResponse.json({ message: "로그인이 필요합니다." }, { status: 401 });

  const originalUrl = new URL(req.url);
  const searchParams = new URLSearchParams(originalUrl.search);
  searchParams.set("tripId", tripId); // ✅ 백엔드가 요구하는 tripId 파라미터

  const headers = buildAuthHeaders(req, me);

  try {
    const backendUrl = `${API_BASE_URL}/api/trips/${tripId}/schedules?${searchParams.toString()}`;
    console.log("[schedules proxy] →", backendUrl);

    const res = await fetch(backendUrl, {
      method: "GET",
      headers,
      cache: "no-store",
    });

    const text = await res.text();
    let json: any = null;
    try {
      json = text ? JSON.parse(text) : null;
    } catch {
      json = text;
    }

    return NextResponse.json(json, { status: res.status });
  } catch (e) {
    console.error(`GET /api/trips/${tripId}/schedules error:`, e);
    return NextResponse.json(
      { message: "백엔드와 통신에 실패했어요." },
      { status: 500 }
    );
  }
}