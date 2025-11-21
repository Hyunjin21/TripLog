import { NextRequest } from "next/server";

const API_BASE_URL = process.env.BACKEND_BASE_URL;

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ tripId: string; conversationId: string }> }
) {
  if (!API_BASE_URL) {
    return new Response(
      JSON.stringify({ error: "BACKEND_BASE_URL is not set" }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }

  // ✅ 여기! params는 Promise니까 반드시 await
  const { tripId, conversationId } = await params;

  // ✅ 프론트에서 온 query string(message 등) 그대로 백엔드로 넘기기
  const backendUrl = new URL(
    `${API_BASE_URL}/api/trips/${tripId}/ai/conversations/${conversationId}/stream`
  );
  req.nextUrl.searchParams.forEach((value, key) => {
    backendUrl.searchParams.set(key, value);
  });

  // ✅ 인증 헤더/쿠키 전달
  const headers: Record<string, string> = {};
  const auth = req.headers.get("authorization");
  const cookie = req.headers.get("cookie");
  if (auth) headers["authorization"] = auth;
  if (cookie) headers["cookie"] = cookie;

  try {
    const backendRes = await fetch(backendUrl.toString(), {
      method: "GET",
      headers,
      cache: "no-store",
    });

    if (!backendRes.body) {
      const text = await backendRes.text().catch(() => "");
      return new Response(
        JSON.stringify({
          error: "AI 스트림 응답을 가져오는 데 실패했어요.",
          backendStatus: backendRes.status,
          backendBody: text,
        }),
        {
          status: 500,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    // 🔥 SSE용 헤더 셋업
    const respHeaders = new Headers();
    respHeaders.set(
      "Content-Type",
      backendRes.headers.get("content-type") ??
        "text/event-stream; charset=utf-8"
    );
    respHeaders.set("Cache-Control", "no-cache, no-transform");
    respHeaders.set("Connection", "keep-alive");

    return new Response(backendRes.body, {
      status: backendRes.status,
      headers: respHeaders,
    });
  } catch (e) {
    console.error(
      `GET /api/trips/${tripId}/ai/conversations/${conversationId}/stream proxy error:`,
      e
    );
    return new Response(
      JSON.stringify({
        error: "AI 스트림 응답을 가져오는 데 실패했어요.",
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
}
