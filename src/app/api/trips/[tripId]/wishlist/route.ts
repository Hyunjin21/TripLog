import { NextRequest } from "next/server";

const BACKEND_BASE =
  process.env.BACKEND_BASE_URL ?? "http://localhost:8080";

const DEV_ACCESS_TOKEN = process.env.DEV_ACCESS_TOKEN;

// 위시리스트 조회
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ tripId: string }> }
) {
  const { tripId } = await params;

  const res = await fetch(`${BACKEND_BASE}/api/trips/${tripId}/wishlist`, {
    headers: DEV_ACCESS_TOKEN
      ? {
          Authorization: `Bearer ${DEV_ACCESS_TOKEN}`,
        }
      : undefined,
  });


  const data = await res.json();
  return Response.json(data, { status: res.status });
}

// 위시리스트 추가
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ tripId: string }> }
) {
  const { tripId } = await params;
  const body = await req.json(); // { placeId, userMemo, isAiSuggested }

  const res = await fetch(`${BACKEND_BASE}/api/trips/${tripId}/wishlist`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(DEV_ACCESS_TOKEN && {
        Authorization: `Bearer ${DEV_ACCESS_TOKEN}`,
      }),
    },
    body: JSON.stringify(body),
  });

  const data = await res.json();
  return Response.json(data, { status: res.status });
}

// 위시리스트 삭제
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ tripId: string; wishlistId?: string }> }
) {
  const { tripId, wishlistId } = await params;

  if (!wishlistId) {
    return new Response("wishlistId required", { status: 400 });
  }

  const res = await fetch(
    `${BACKEND_BASE}/api/trips/${tripId}/wishlist/${wishlistId}`,
    {
      method: "DELETE",
      headers: DEV_ACCESS_TOKEN
        ? {
            Authorization: `Bearer ${DEV_ACCESS_TOKEN}`,
          }
        : undefined,
    }
  );

  return new Response(null, { status: res.status });
}
