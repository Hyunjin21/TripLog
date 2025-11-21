import { NextRequest, NextResponse } from "next/server";

const API_BASE =
  process.env.BACKEND_BASE_URL ?? "http://localhost:8080";
const DEV_ACCESS_TOKEN = process.env.DEV_ACCESS_TOKEN; // 🔹 위시리스트랑 통일

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ tripId: string }> }
) {
  try {
    const { tripId } = await context.params;
    const body = await req.json();

    // 브라우저에서 온 쿠키/Authorization
    const cookie = req.headers.get("cookie") ?? "";
    let auth = req.headers.get("authorization") ?? "";

    // 🔥 브라우저에서 auth 안 달고 오면, DEV 토큰으로 대신 넣어주기
    if (!auth && DEV_ACCESS_TOKEN) {
      auth = `Bearer ${DEV_ACCESS_TOKEN}`;
    }

    const backendRes = await fetch(
      `${API_BASE}/api/trips/${tripId}/ai/recommend-schedules`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(cookie ? { cookie } : {}),
          ...(auth ? { Authorization: auth } : {}), // ← 대문자 A로 맞추기
        },
        body: JSON.stringify(body),
      }
    );

    const text = await backendRes.text();

    return new NextResponse(text, {
      status: backendRes.status,
      headers: {
        "Content-Type":
          backendRes.headers.get("Content-Type") ?? "text/plain",
      },
    });
  } catch (err: any) {
    console.error("[AI PROXY ERROR]", err);
    return NextResponse.json(
      { error: "Proxy error", detail: String(err) },
      { status: 500 }
    );
  }
}
