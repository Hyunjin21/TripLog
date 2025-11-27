// // src/app/api/trips/[tripId]/ai/conversations/[conversationId]/route.ts
// import { NextRequest } from "next/server";

// const API_BASE_URL = process.env.BACKEND_BASE_URL;

// export async function GET(
//   req: NextRequest,
//   { params }: { params: Promise<{ tripId: string; conversationId: string }> }
// ) {
//   if (!API_BASE_URL) {
//     return new Response(
//       JSON.stringify({ error: "BACKEND_BASE_URL is not set" }),
//       { status: 500, headers: { "Content-Type": "application/json" } }
//     );
//   }

//   const { tripId, conversationId } = await params;
//   const backendUrl = `${API_BASE_URL}/api/trips/${tripId}/ai/conversations/${conversationId}`;

//   const headers: Record<string, string> = {};
//   const auth = req.headers.get("authorization");
//   const cookie = req.headers.get("cookie");
//   if (auth) headers["authorization"] = auth;
//   if (cookie) headers["cookie"] = cookie;

//   try {
//     const backendRes = await fetch(backendUrl, {
//       method: "GET",
//       headers,
//       cache: "no-store",
//     });

//     const text = await backendRes.text();
//     return new Response(text, {
//       status: backendRes.status,
//       headers: {
//         "Content-Type":
//           backendRes.headers.get("content-type") ?? "application/json",
//       },
//     });
//   } catch (e) {
//     console.error(
//       `GET /api/trips/${tripId}/ai/conversations/${conversationId} proxy error:`,
//       e
//     );
//     return new Response(
//       JSON.stringify({
//         error: "대화 상세를 가져오는 데 실패했어요.",
//       }),
//       { status: 500, headers: { "Content-Type": "application/json" } }
//     );
//   }
// }


// src/app/api/trips/[tripId]/ai/conversations/[conversationId]/route.ts
import { NextRequest } from "next/server";

const API_BASE_URL = process.env.BACKEND_BASE_URL;

export async function GET(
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

  // 🔥 여기! messages 까지 붙여서 백엔드로 프록시
  const backendUrl = `${API_BASE_URL}/api/trips/${tripId}/ai/conversations/${conversationId}/messages`;

  const headers: Record<string, string> = {};
  const auth = req.headers.get("authorization");
  const cookie = req.headers.get("cookie");
  if (auth) headers["authorization"] = auth;
  if (cookie) headers["cookie"] = cookie;

  try {
    const backendRes = await fetch(backendUrl, {
      method: "GET",
      headers,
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
      `GET /api/trips/${tripId}/ai/conversations/${conversationId} (messages proxy) error:`,
      e
    );
    return new Response(
      JSON.stringify({
        error: "대화 상세를 가져오는 데 실패했어요.",
      }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
