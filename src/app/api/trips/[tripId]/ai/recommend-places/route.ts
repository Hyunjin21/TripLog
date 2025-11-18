import { NextRequest, NextResponse } from "next/server";

const API_BASE = process.env.BACKEND_BASE_URL ?? "http://localhost:8080";
const DEV_TOKEN = process.env.DEV_ACCESS_TOKEN;

function buildAuthHeader(req: NextRequest): string | undefined {
  const fromClient = req.headers.get("authorization");
  if (fromClient && fromClient.trim().length > 0) return fromClient;

  if (!DEV_TOKEN) return undefined;
  return DEV_TOKEN.startsWith("Bearer ")
    ? DEV_TOKEN
    : `Bearer ${DEV_TOKEN}`;
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ tripId: string }> }
) {
  try {
    const { tripId } = await context.params;
    const body = await req.json();

    const cookie = req.headers.get("cookie") ?? "";
    const auth = buildAuthHeader(req);

    console.log("[AI recommend-places] tripId:", tripId);
    console.log("[AI recommend-places] auth 존재 여부:", !!auth);
    console.log(
      "[AI recommend-places] Authorization header:",
      auth ? auth.slice(0, 40) + "..." : "NONE"
    );

    const backendRes = await fetch(
      `${API_BASE}/api/trips/${tripId}/ai/recommend-places`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(cookie ? { cookie } : {}),
          ...(auth ? { Authorization: auth } : {}),
        },
        body: JSON.stringify(body),
      }
    );

    const text = await backendRes.text();
    console.log("[AI recommend-places] backend status:", backendRes.status);

    return new NextResponse(text, {
      status: backendRes.status,
      headers: {
        "Content-Type":
          backendRes.headers.get("Content-Type") ?? "application/json",
      },
    });
  } catch (err: any) {
    console.error("[AI recommend-places PROXY ERROR]", err);
    return NextResponse.json(
      { error: "Proxy error", detail: String(err) },
      { status: 500 }
    );
  }
}
