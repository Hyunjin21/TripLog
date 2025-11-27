import { NextRequest } from "next/server";

const API_BASE_URL = process.env.BACKEND_BASE_URL;

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ tripId: string; conversationId: string }> }
) {
  if (!API_BASE_URL) {
    return new Response(
      JSON.stringify({ error: "BACKEND_BASE_URL is not set" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }

  const { tripId, conversationId } = await params;
  const body = await req.json();

  const backendUrl = `${API_BASE_URL}/api/trips/${tripId}/ai/conversations/${conversationId}/apply-schedules`;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  const auth = req.headers.get("authorization");
  const cookie = req.headers.get("cookie");
  if (auth) headers["authorization"] = auth;
  if (cookie) headers["cookie"] = cookie;

  try {
    const backendRes = await fetch(backendUrl, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
      cache: "no-store",
    });

    const text = await backendRes.text();
    return new Response(text, {
      status: backendRes.status,
      headers: {
        "Content-Type":
          backendRes.headers.get("content-type") ?? "application/json",
      },
    });
  } catch (e) {
    console.error(
      `POST /api/trips/${tripId}/ai/conversations/${conversationId}/apply-schedules proxy error:`,
      e
    );
    return new Response(
      JSON.stringify({
        error: "AI 일정 확정 요청을 전달하는 데 실패했어요.",
      }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
