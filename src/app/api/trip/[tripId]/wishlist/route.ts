// // src/app/api/trip/[tripId]/wishlist/route.ts
// import { NextRequest } from "next/server";

// const BACKEND_BASE =
//   process.env.BACKEND_BASE_URL ?? "http://localhost:8080";

// const DEV_ACCESS_TOKEN = process.env.DEV_ACCESS_TOKEN;

// // 위시리스트 조회
// export async function GET(
//   req: NextRequest,
//   { params }: { params: Promise<{ tripId: string }> }
// ) {
//   const { tripId } = await params;

//   const res = await fetch(`${BACKEND_BASE}/api/trip/${tripId}/wishlist`);
//   const data = await res.json();

//   return Response.json(data, { status: res.status });
// }

// // 위시리스트 추가
// export async function POST(
//   req: NextRequest,
//   { params }: { params: Promise<{ tripId: string }> }
// ) {
//   const { tripId } = await params;
//   const body = await req.json(); // { placeId, userMemo, isAiSuggested }

//   const res = await fetch(`${BACKEND_BASE}/api/trip/${tripId}/wishlist`, {
//     method: "POST",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify(body),
//   });

//   const data = await res.json();
//   return Response.json(data, { status: res.status });
// }

// // 위시리스트 삭제
// export async function DELETE(
//   req: NextRequest,
//   { params }: { params: Promise<{ tripId: string; wishlistId?: string }> }
// ) {
//   const { tripId, wishlistId } = await params;

//   // /api/trip/[tripId]/wishlist/[wishlistId] 라우트가 따로 있으면
//   // 이 파일이 아니라 그쪽에 DELETE를 만들어야 할 수도 있어.
//   // (스웨거 path 구조 보고 맞춰줘!)
//   if (!wishlistId) {
//     return new Response("wishlistId required", { status: 400 });
//   }

//   const res = await fetch(
//     `${BACKEND_BASE}/api/trip/${tripId}/wishlist/${wishlistId}`,
//     {
//       method: "DELETE",
//     }
//   );

//   return new Response(null, { status: res.status });
// }


// src/app/api/trip/[tripId]/wishlist/route.ts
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

  // 실패 원인 확인하고 싶으면 로그도 추가해봐
  // console.log("wishlist GET status:", res.status);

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
