// import { NextRequest } from "next/server";

// const API_BASE_URL = process.env.BACKEND_BASE_URL;

// export async function GET(
//   req: NextRequest,
//   { params }: { params: Promise<{ tripId: string; conversationId: string }> }
// ) {
//   if (!API_BASE_URL) {
//     return new Response(
//       JSON.stringify({ error: "BACKEND_BASE_URL is not set" }),
//       {
//         status: 500,
//         headers: { "Content-Type": "application/json" },
//       }
//     );
//   }

//   // ✅ 여기! params는 Promise니까 반드시 await
//   const { tripId, conversationId } = await params;

//   // ✅ 프론트에서 온 query string(message 등) 그대로 백엔드로 넘기기
//   const backendUrl = new URL(
//     `${API_BASE_URL}/api/trips/${tripId}/ai/conversations/${conversationId}/stream`
//   );
//   req.nextUrl.searchParams.forEach((value, key) => {
//     backendUrl.searchParams.set(key, value);
//   });

//   // ✅ 인증 헤더/쿠키 전달
//   const headers: Record<string, string> = {};
//   const auth = req.headers.get("authorization");
//   const cookie = req.headers.get("cookie");
//   if (auth) headers["authorization"] = auth;
//   if (cookie) headers["cookie"] = cookie;

//   try {
//     const backendRes = await fetch(backendUrl.toString(), {
//       method: "GET",
//       headers,
//       cache: "no-store",
//     });

//     if (!backendRes.body) {
//       const text = await backendRes.text().catch(() => "");
//       return new Response(
//         JSON.stringify({
//           error: "AI 스트림 응답을 가져오는 데 실패했어요.",
//           backendStatus: backendRes.status,
//           backendBody: text,
//         }),
//         {
//           status: 500,
//           headers: { "Content-Type": "application/json" },
//         }
//       );
//     }

//     // 🔥 SSE용 헤더 셋업
//     const respHeaders = new Headers();
//     respHeaders.set(
//       "Content-Type",
//       backendRes.headers.get("content-type") ??
//         "text/event-stream; charset=utf-8"
//     );
//     respHeaders.set("Cache-Control", "no-cache, no-transform");
//     respHeaders.set("Connection", "keep-alive");

//     return new Response(backendRes.body, {
//       status: backendRes.status,
//       headers: respHeaders,
//     });
//   } catch (e) {
//     console.error(
//       `GET /api/trips/${tripId}/ai/conversations/${conversationId}/stream proxy error:`,
//       e
//     );
//     return new Response(
//       JSON.stringify({
//         error: "AI 스트림 응답을 가져오는 데 실패했어요.",
//       }),
//       {
//         status: 500,
//         headers: { "Content-Type": "application/json" },
//       }
//     );
//   }
// }


import { NextRequest } from "next/server";

const API_BASE_URL = process.env.BACKEND_BASE_URL;

// (선택) 확실히 node 런타임 쓰고 싶으면
// export const runtime = "nodejs";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ tripId: string; conversationId: string }> }
) {
  if (!API_BASE_URL) {
    return new Response(
      JSON.stringify({ error: "BACKEND_BASE_URL is not set" }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }

  // ✅ params는 Promise니까 await 필수
  const { tripId, conversationId } = await params;

  // ✅ 프론트에서 온 query string(message 등) 그대로 백엔드로 넘기기
  const backendUrl = new URL(
    `${API_BASE_URL}/api/trips/${tripId}/ai/conversations/${conversationId}/stream`
  );
  req.nextUrl.searchParams.forEach((value, key) => {
    backendUrl.searchParams.set(key, value);
  });

  // ✅ 인증 헤더/쿠키 전달
  const headers: Record<string, string> = {};
  const auth = req.headers.get("authorization");
  const cookie = req.headers.get("cookie");
  if (auth) headers["authorization"] = auth;
  if (cookie) headers["cookie"] = cookie;

  let backendRes: Response;

  try {
    backendRes = await fetch(backendUrl.toString(), {
      method: "GET",
      headers,
      cache: "no-store",
    });
  } catch (e) {
    console.error(
      `[SSE proxy] backend fetch error /trips/${tripId}/ai/conversations/${conversationId}/stream:`,
      e
    );
    return new Response(
      JSON.stringify({
        error: "AI 스트림 백엔드에 연결하는 데 실패했어요.",
      }),
      {
        status: 502,
        headers: { "Content-Type": "application/json" },
      }
    );
  }

  if (!backendRes.body || !backendRes.ok) {
    const text = await backendRes.text().catch(() => "");
    console.error(
      "[SSE proxy] backend returned error status:",
      backendRes.status,
      text
    );

    return new Response(
      JSON.stringify({
        error: "AI 스트림 응답을 가져오는 데 실패했어요.",
        backendStatus: backendRes.status,
        backendBody: text,
      }),
      {
        status: 502,
        headers: { "Content-Type": "application/json" },
      }
    );
  }

  // 🔥 여기부터: backendRes.body를 직접 리턴하지 말고, 한 번 감싸서 에러를 우리가 컨트롤
  const readable = new ReadableStream({
    async start(controller) {
      const reader = backendRes.body!.getReader();

      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          if (value) controller.enqueue(value);
        }
      } catch (err: any) {
        // ⭐ 핵심: 소켓 끊김(terminated, UND_ERR_SOCKET 등)은 여기서 그냥 로그만 찍고 무시
        console.warn("[SSE proxy] stream read error (ignored):", err?.code || err?.message || err);
      } finally {
        try {
          controller.close();
        } catch {
          // ignore
        }
        try {
          reader.releaseLock();
        } catch {
          // ignore
        }
      }
    },
    cancel() {
      // 클라이언트 탭이 닫히는 등으로 스트림 취소될 때
      backendRes.body?.cancel().catch(() => {});
    },
  });

  const respHeaders = new Headers();
  respHeaders.set(
    "Content-Type",
    backendRes.headers.get("content-type") ??
      "text/event-stream; charset=utf-8"
  );
  respHeaders.set("Cache-Control", "no-cache, no-transform");
  respHeaders.set("Connection", "keep-alive");

  // ✅ 여기서는 백엔드 status 그대로 안 넘기고, 정상 스트림이면 그냥 200으로 고정하는 게 안전함
  return new Response(readable, {
    status: 200,
    headers: respHeaders,
  });
}
