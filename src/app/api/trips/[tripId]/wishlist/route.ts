import { NextRequest, NextResponse } from "next/server";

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
// export async function DELETE(
//   req: NextRequest,
//   context: { params: { tripId: string; wishlistItemId: string } }
// ) {
//   const { tripId, wishlistItemId } = context.params;

//   try {
//     // 브라우저에서 온 쿠키/Authorization
//     const cookie = req.headers.get("cookie") ?? "";
//     let auth = req.headers.get("authorization") ?? "";

//     // 로컬에서 토큰 없으면 DEV 토큰으로 대체
//     if (!auth && DEV_ACCESS_TOKEN) {
//       auth = `Bearer ${DEV_ACCESS_TOKEN}`;
//     }

//     const backendRes = await fetch(
//       `${BACKEND_BASE}/api/trips/${tripId}/wishlist/${wishlistItemId}`,
//       {
//         method: "DELETE",
//         headers: {
//           ...(cookie ? { cookie } : {}),
//           ...(auth ? { Authorization: auth } : {}),
//         },
//       }
//     );

//     const text = await backendRes.text();

//     return new NextResponse(text, {
//       status: backendRes.status,
//       headers: {
//         "Content-Type":
//           backendRes.headers.get("Content-Type") ?? "text/plain",
//       },
//     });
//   } catch (err: any) {
//     console.error("[wishlist DELETE proxy error]", err);
//     return NextResponse.json(
//       { error: "Proxy error", detail: String(err) },
//       { status: 500 }
//     );
//   }
// }