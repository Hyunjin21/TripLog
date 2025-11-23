import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "../_utils/auth";

const API_BASE_URL = process.env.BACKEND_BASE_URL;

// 트립노트 공유 링크 생성
export async function POST(req: NextRequest) {
  if (!API_BASE_URL) {
    return NextResponse.json(
      { message: "BACKEND_BASE_URL이 설정되지 않았습니다." },
      { status: 500 },
    );
  }

  try {
    const me = await getAuthUser(req);
    if (!me) {
      return NextResponse.json(
        { message: "로그인이 필요합니다." },
        { status: 401 },
      );
    }

    const cookie = req.headers.get("cookie") ?? "";
    const body = (await req.json()) as { noteId?: number };

    if (!body?.noteId) {
      return NextResponse.json(
        { message: "noteId 가 필요합니다." },
        { status: 400 },
      );
    }

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      Accept: "application/json",
      "X-User-Id": String(me.id),
    };
    if (cookie) headers["Cookie"] = cookie;

    const backendRes = await fetch(`${API_BASE_URL}/api/share-links`, {
      method: "POST",
      headers,
      body: JSON.stringify({ noteId: body.noteId }),
      cache: "no-store",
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
      const msg =
        (data && (data.message || data.error)) ||
        `백엔드 오류: ${backendRes.status}`;
      return NextResponse.json(
        { message: msg },
        { status: backendRes.status },
      );
    }

    return new NextResponse(text, {
      status: backendRes.status,
      headers: {
        "Content-Type":
          backendRes.headers.get("content-type") ?? "application/json",
      },
    });
  } catch (e) {
    console.error("POST /api/share-links proxy error:", e);
    return NextResponse.json(
      { message: "공유 링크 생성 중 오류가 발생했어요." },
      { status: 500 },
    );
  }
}
