import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "../../_utils/auth";

const API_BASE_URL = process.env.BACKEND_BASE_URL;

type RouteParams = {
  params: Promise<{ noteId: string }>;
};

// 특정 트립노트 상세 조회
export async function GET(req: NextRequest, ctx: RouteParams) {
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

  const { noteId } = await ctx.params;

  if (!noteId) {
    return NextResponse.json(
      { message: "noteId가 필요합니다." },
      { status: 400 }
    );
  }

  const cookie = req.headers.get("cookie") ?? "";

  const headers: Record<string, string> = {
    "X-User-Id": String(me.id),
    accept: "application/json",
  };
  if (cookie) headers.cookie = cookie;

  try {
    const backendRes = await fetch(
      `${API_BASE_URL}/api/trip-notes/${noteId}`,
      {
        method: "GET",
        headers,
        cache: "no-store",
      }
    );

    const text = await backendRes.text();

    return new NextResponse(text, {
      status: backendRes.status,
      headers: {
        "Content-Type":
          backendRes.headers.get("content-type") ?? "application/json",
      },
    });
  } catch (e) {
    console.error(`GET /api/trip-notes/${noteId} proxy error:`, e);
    return NextResponse.json(
      { message: "트립노트 상세 조회 중 오류가 발생했어요." },
      { status: 500 }
    );
  }
}

// 트립노트 삭제
export async function DELETE(req: NextRequest, ctx: RouteParams) {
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

  const { noteId } = await ctx.params;

  if (!noteId) {
    return NextResponse.json(
      { message: "noteId가 필요합니다." },
      { status: 400 },
    );
  }

  const numericId = Number(noteId);
  if (!Number.isFinite(numericId)) {
    return NextResponse.json(
      { message: "잘못된 트립노트 ID 입니다." },
      { status: 400 },
    );
  }

  const cookie = req.headers.get("cookie") ?? "";

  const headers: Record<string, string> = {
    "X-User-Id": String(me.id),
    accept: "application/json",
  };
  if (cookie) headers.cookie = cookie;

  try {
    const backendRes = await fetch(
      `${API_BASE_URL}/api/trip-notes/${numericId}`,
      {
        method: "DELETE",
        headers,
        cache: "no-store",
      },
    );

    if (backendRes.status === 204) {
      return new NextResponse(null, { status: 204 });
    }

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
      const msg =
        (data && (data.message || data.error)) ||
        `백엔드 오류: ${backendRes.status}`;
      return NextResponse.json(
        { message: msg },
        { status: backendRes.status },
      );
    }

    return NextResponse.json(data, { status: backendRes.status });
  } catch (e) {
    console.error(`DELETE /api/trip-notes/${noteId} proxy error:`, e);
    return NextResponse.json(
      { message: "트립노트 삭제 중 오류가 발생했어요." },
      { status: 500 },
    );
  }
}