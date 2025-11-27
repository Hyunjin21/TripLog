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
  const body = await req.json();

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  const auth = req.headers.get("authorization");
  const cookie = req.headers.get("cookie");

  if (auth) headers["authorization"] = auth;
  if (cookie) headers["cookie"] = cookie;

  try {
    const backendRes = await fetch(
      `${API_BASE_URL}/api/trips/${tripId}/ai/conversations`,
      {
        method: "POST",
        headers,
        body: JSON.stringify(body),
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
      `POST /api/trips/${tripId}/ai/conversations proxy error:`,
      e
    );
    return NextResponse.json(
      { error: "백엔드와 통신에 실패했어요." },
      { status: 500 }
    );
  }
}


