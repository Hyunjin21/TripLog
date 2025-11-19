import { NextRequest, NextResponse } from "next/server";

const API_BASE_URL = process.env.BACKEND_BASE_URL;

// 인증된 사용자 정보 조회
async function getAuthUser(req: NextRequest) {
  if (!API_BASE_URL) return null;

  const cookie = req.headers.get("cookie") ?? "";
  if (!cookie) return null;

  const res = await fetch(`${API_BASE_URL}/api/user`, {
    method: "GET",
    headers: { cookie },
    cache: "no-store",
  });

  if (!res.ok) return null;

  try {
    const me = await res.json();
    return me as { id: number; email: string; nickname: string };
  } catch {
    return null;
  }
}

// GET /api/trips/{tripId} 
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
  if (!me) {
    return NextResponse.json(
      { message: "로그인이 필요합니다." },
      { status: 401 }
    );
  }

  const cookie = req.headers.get("cookie") ?? "";

  const headers: Record<string, string> = {};
  if (cookie) headers.cookie = cookie;
  headers["X-User-Id"] = String(me.id);

  try {
    const res = await fetch(`${API_BASE_URL}/api/trips/${tripId}`, {
      method: "GET",
      headers,
      cache: "no-store",
    });

    const text = await res.text();
    let json: unknown = null;
    try {
      json = text ? JSON.parse(text) : null;
    } catch {
      json = text;
    }

    return NextResponse.json(json, { status: res.status });
  } catch (e) {
    console.error(`GET /api/trips/${tripId} proxy error:`, e);
    return NextResponse.json(
      { message: "백엔드와 통신에 실패했어요." },
      { status: 500 }
    );
  }
}

// DELETE /api/trips/{tripId} 
export async function DELETE(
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
  if (!me) {
    return NextResponse.json(
      { message: "로그인이 필요합니다." },
      { status: 401 }
    );
  }

  const cookie = req.headers.get("cookie") ?? "";

  const headers: Record<string, string> = {};
  if (cookie) headers.cookie = cookie;
  headers["X-User-Id"] = String(me.id);

  try {
    const res = await fetch(`${API_BASE_URL}/api/trips/${tripId}`, {
      method: "DELETE",
      headers,
    });

    // 204(No Content) 처리
    if (res.status === 204) {
      return NextResponse.json({ ok: true }, { status: 200 });
    }

    const text = await res.text();
    let json: unknown = null;
    try {
      json = text ? JSON.parse(text) : null;
    } catch {
      json = text;
    }

    return NextResponse.json(json, { status: res.status });
  } catch (e) {
    console.error(`DELETE /api/trips/${tripId} proxy error:`, e);
    return NextResponse.json(
      { message: "백엔드와 통신에 실패했어요." },
      { status: 500 }
    );
  }
}
