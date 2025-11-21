// import { NextRequest, NextResponse } from "next/server";

// const BACKEND_BASE =
//   process.env.BACKEND_BASE_URL ?? "http://localhost:8080";

// const DEV_ACCESS_TOKEN = process.env.DEV_ACCESS_TOKEN;

// // 위시리스트 조회
// export async function GET(
//   req: NextRequest,
//   { params }: { params: Promise<{ tripId: string }> }
// ) {
//   const { tripId } = await params;

//   const res = await fetch(`${BACKEND_BASE}/api/trips/${tripId}/wishlist`, {
//     headers: DEV_ACCESS_TOKEN
//       ? {
//           Authorization: `Bearer ${DEV_ACCESS_TOKEN}`,
//         }
//       : undefined,
//   });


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

//   const res = await fetch(`${BACKEND_BASE}/api/trips/${tripId}/wishlist`, {
//     method: "POST",
//     headers: {
//       "Content-Type": "application/json",
//       ...(DEV_ACCESS_TOKEN && {
//         Authorization: `Bearer ${DEV_ACCESS_TOKEN}`,
//       }),
//     },
//     body: JSON.stringify(body),
//   });

//   const data = await res.json();
//   return Response.json(data, { status: res.status });
// }


import { NextRequest, NextResponse } from "next/server";

const API_BASE_URL = process.env.BACKEND_BASE_URL;

// ✅ 로그인 사용자 정보 가져오기 (이미 다른 파일에도 있는 패턴)
async function getAuthUser(req: NextRequest) {
  if (!API_BASE_URL) return null;

  const cookie = req.headers.get("cookie") ?? "";
  if (!cookie) return null;

  try {
    const res = await fetch(`${API_BASE_URL}/api/user`, {
      method: "GET",
      headers: { cookie },
      cache: "no-store",
    });

    if (!res.ok) return null;

    const me = await res.json();
    return me as { id: number; email: string; nickname: string };
  } catch {
    return null;
  }
}

// ✅ 공통: 헤더 만들어주는 작은 유틸
function buildAuthHeaders(req: NextRequest, me: { id: number }) {
  const cookie = req.headers.get("cookie") ?? "";

  const headers: Record<string, string> = {};
  if (cookie) headers.cookie = cookie;
  headers["X-User-Id"] = String(me.id);

  return headers;
}

// ✅ 위시리스트 조회: GET /api/trip/[tripId]/wishlist
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ tripId: string }> }
) {
  if (!API_BASE_URL) {
    return NextResponse.json(
      { message: "BACKEND_BASE_URL이 설정되지 않았습니다." },
      { status: 500 }
    );
  }

  const { tripId } = await params;

  const me = await getAuthUser(req);
  if (!me) {
    return NextResponse.json(
      { message: "로그인이 필요합니다." },
      { status: 401 }
    );
  }

  const headers = buildAuthHeaders(req, me);

  try {
    const res = await fetch(`${API_BASE_URL}/api/trips/${tripId}/wishlist`, {
      method: "GET",
      headers,
      cache: "no-store",
    });

    const text = await res.text();
    let json: unknown = null;
    try {
      json = text ? JSON.parse(text) : null;
    } catch {
      json = text;
    }

    return NextResponse.json(json, { status: res.status });
  } catch (e) {
    console.error(
      `GET /api/trips/${tripId}/wishlist proxy error:`,
      e
    );
    return NextResponse.json(
      { message: "백엔드와 통신에 실패했어요." },
      { status: 500 }
    );
  }
}

// ✅ 위시리스트 추가: POST /api/trip/[tripId]/wishlist
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ tripId: string }> }
) {
  if (!API_BASE_URL) {
    return NextResponse.json(
      { message: "BACKEND_BASE_URL이 설정되지 않았습니다." },
      { status: 500 }
    );
  }

  const { tripId } = await params;
  const body = await req.json(); // { placeId, userMemo, isAiSuggested }

  const me = await getAuthUser(req);
  if (!me) {
    return NextResponse.json(
      { message: "로그인이 필요합니다." },
      { status: 401 }
    );
  }

  const headers = {
    ...buildAuthHeaders(req, me),
    "Content-Type": "application/json",
  };

  try {
    const res = await fetch(`${API_BASE_URL}/api/trips/${tripId}/wishlist`, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
    });

    const text = await res.text();
    let json: unknown = null;
    try {
      json = text ? JSON.parse(text) : null;
    } catch {
      json = text;
    }

    return NextResponse.json(json, { status: res.status });
  } catch (e) {
    console.error(
      `POST /api/trips/${tripId}/wishlist proxy error:`,
      e
    );
    return NextResponse.json(
      { message: "백엔드와 통신에 실패했어요." },
      { status: 500 }
    );
  }
}
