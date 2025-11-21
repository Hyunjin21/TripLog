// import { NextRequest, NextResponse } from "next/server";

// const BACKEND_BASE =
//   process.env.BACKEND_BASE_URL ?? "http://localhost:8080";
// const DEV_ACCESS_TOKEN = process.env.DEV_ACCESS_TOKEN;

// export async function DELETE(
//   req: NextRequest,
//   context: { params: Promise<{ tripId: string; wishlistItemId: string }> }
// ) {
//   const { tripId, wishlistItemId } = await context.params;

//   try {
//     const cookie = req.headers.get("cookie") ?? "";
//     let auth = req.headers.get("authorization") ?? "";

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
//     console.log(
//       "[wishlist DELETE] backend status:",
//       backendRes.status,
//       "body:",
//       text
//     );

//     // ✅ 204는 body 없이 보내야 함!
//     if (backendRes.status === 204) {
//       return new NextResponse(null, {
//         status: 204,
//       });
//     }

//     // 그 외 상태는 백엔드 응답 그대로 전달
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


import { NextRequest, NextResponse } from "next/server";

const API_BASE_URL =
  process.env.BACKEND_BASE_URL ?? "http://localhost:8080";

// ✅ 공통: 로그인 사용자 조회 (다른 파일에 이미 있으면 거기서 import 해도 됨)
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

// ✅ 공통: 백엔드로 넘길 인증 헤더 생성
function buildAuthHeaders(req: NextRequest, me: { id: number }) {
  const cookie = req.headers.get("cookie") ?? "";

  const headers: Record<string, string> = {};
  if (cookie) headers.cookie = cookie;
  headers["X-User-Id"] = String(me.id);

  return headers;
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ tripId: string; wishlistItemId: string }> }
) {
  if (!API_BASE_URL) {
    return NextResponse.json(
      { message: "BACKEND_BASE_URL이 설정되지 않았습니다." },
      { status: 500 }
    );
  }

  const { tripId, wishlistItemId } = await params;

  // ✅ 로그인 여부 체크
  const me = await getAuthUser(req);
  if (!me) {
    return NextResponse.json(
      { message: "로그인이 필요합니다." },
      { status: 401 }
    );
  }

  const headers = buildAuthHeaders(req, me);

  try {
    const backendRes = await fetch(
      `${API_BASE_URL}/api/trips/${tripId}/wishlist/${wishlistItemId}`,
      {
        method: "DELETE",
        headers,
      }
    );

    const text = await backendRes.text();
    console.log(
      "[wishlist DELETE] backend status:",
      backendRes.status,
      "body:",
      text
    );

    // ✅ 204는 body 없이 보내기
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
