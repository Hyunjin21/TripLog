import { NextRequest, NextResponse } from "next/server";

const BACKEND_BASE =
  process.env.BACKEND_BASE_URL ?? "http://localhost:8080";
const DEV_ACCESS_TOKEN = process.env.DEV_ACCESS_TOKEN;

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ tripId: string; wishlistItemId: string }> }
) {
  const { tripId, wishlistItemId } = await context.params;

  try {
    const cookie = req.headers.get("cookie") ?? "";
    let auth = req.headers.get("authorization") ?? "";

    if (!auth && DEV_ACCESS_TOKEN) {
      auth = `Bearer ${DEV_ACCESS_TOKEN}`;
    }

    const backendRes = await fetch(
      `${BACKEND_BASE}/api/trips/${tripId}/wishlist/${wishlistItemId}`,
      {
        method: "DELETE",
        headers: {
          ...(cookie ? { cookie } : {}),
          ...(auth ? { Authorization: auth } : {}),
        },
      }
    );

    const text = await backendRes.text();
    console.log(
      "[wishlist DELETE] backend status:",
      backendRes.status,
      "body:",
      text
    );

    // ✅ 204는 body 없이 보내야 함!
    if (backendRes.status === 204) {
      return new NextResponse(null, {
        status: 204,
      });
    }

    // 그 외 상태는 백엔드 응답 그대로 전달
    return new NextResponse(text, {
      status: backendRes.status,
      headers: {
        "Content-Type":
          backendRes.headers.get("Content-Type") ?? "text/plain",
      },
    });
  } catch (err: any) {
    console.error("[wishlist DELETE proxy error]", err);
    return NextResponse.json(
      { error: "Proxy error", detail: String(err) },
      { status: 500 }
    );
  }
}
