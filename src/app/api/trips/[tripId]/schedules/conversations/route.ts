import { NextRequest, NextResponse } from "next/server";

const API_BASE_URL = process.env.BACKEND_BASE_URL;

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ tripId: string }> }
) {
  if (!API_BASE_URL) {
    return NextResponse.json(
      { error: "BACKEND_BASE_URL is not set" },
      { status: 500 }
    );
  }

  const { tripId } = await params;

  // 👉 프론트에서 온 body 그대로 백엔드로 전달
  const body = await req.json();

  // 👉 "정상 동작하는 라우트"에서 쓰는 헤더 패턴 그대로 쓰기
  //    (Wishlist / schedules GET 라우트 로직 참고해서 맞춰줘도 됨)
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  // 보통은 여기 둘 중 하나 or 둘 다 씀
  const auth = req.headers.get("authorization");
  const cookie = req.headers.get("cookie");

  if (auth) headers["authorization"] = auth;
  if (cookie) headers["cookie"] = cookie;

  try {
    const backendRes = await fetch(
      `${API_BASE_URL}/api/trips/${tripId}/schedules/batch`,
      {
        method: "POST",
        headers,
        body: JSON.stringify(body),
      }
    );

    const text = await backendRes.text();

    // 👇 백엔드에서 주는 상태코드를 그대로 프론트로 전달
    return new NextResponse(text, {
      status: backendRes.status,
      headers: {
        "Content-Type":
          backendRes.headers.get("content-type") ?? "application/json",
      },
    });
  } catch (e) {
    console.error(
      `POST /api/trips/${tripId}/schedules/batch proxy error:`,
      e
    );
    return NextResponse.json(
      { error: "백엔드와 통신에 실패했어요." },
      { status: 500 }
    );
  }
}
