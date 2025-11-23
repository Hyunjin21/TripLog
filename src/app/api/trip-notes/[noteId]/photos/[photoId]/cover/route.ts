import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "../../../../../_utils/auth";

const API_BASE_URL = process.env.BACKEND_BASE_URL;

type RouteParams = {
  params: Promise<{
    noteId: string;
    photoId: string;
  }>;
};

// 트립노트 커버 사진 변경
export async function PATCH(req: NextRequest, ctx: RouteParams) {
  if (!API_BASE_URL) {
    return NextResponse.json(
      { message: "BACKEND_BASE_URL 가 설정되어 있지 않습니다." },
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

  const { noteId, photoId } = await ctx.params; 

  const backendUrl = `${API_BASE_URL}/api/trip-notes/${noteId}/photos/${photoId}/cover`;
  const cookie = req.headers.get("cookie") ?? "";

  const headers: Record<string, string> = {
    "X-User-Id": String(me.id),
  };
  if (cookie) headers.cookie = cookie;

  const backendRes = await fetch(backendUrl, {
    method: "PATCH",
    headers,
    cache: "no-store",
  });

  const text = await backendRes.text();

  return new NextResponse(text, {
    status: backendRes.status,
    headers: {
      "Content-Type":
        backendRes.headers.get("content-type") ?? "application/json",
    },
  });
}
