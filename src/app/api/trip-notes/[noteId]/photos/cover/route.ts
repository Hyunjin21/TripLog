import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "../../../../_utils/auth";

const API_BASE_URL = process.env.BACKEND_BASE_URL;

type RouteParams = {
  params: Promise<{ noteId: string }>;
};

// 트립노트 커버 이미지 조회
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
      `${API_BASE_URL}/api/trip-notes/${noteId}/photos/cover`,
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
    console.error(
      `GET /api/trip-notes/${noteId}/photos/cover proxy error:`,
      e
    );
    return NextResponse.json(
      { message: "트립노트 커버 조회 중 오류가 발생했어요." },
      { status: 500 }
    );
  }
}
