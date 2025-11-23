import { NextRequest } from "next/server";

const API_BASE_URL = process.env.BACKEND_BASE_URL;

export async function getAuthUser(req: NextRequest) {
  if (!API_BASE_URL) {
    console.error("[getAuthUser] BACKEND_BASE_URL 미설정");
    return null;
  }

  const cookie = req.headers.get("cookie") ?? "";
  if (!cookie) {
    console.log("[getAuthUser] cookie 없음");
    return null;
  }

  console.log("[getAuthUser] incoming cookie =", cookie);

  const res = await fetch(`${API_BASE_URL}/api/user`, {
    method: "GET",
    headers: {
      Cookie: cookie,
      Accept: "application/json",
    },
    cache: "no-store",
  });

  const text = await res.text();
  console.log(
    "[getAuthUser] /api/user status =",
    res.status,
    "body =",
    text
  );

  if (!res.ok) return null;

  try {
    const me = JSON.parse(text);
    console.log("[getAuthUser] parsed user =", me);
    return me as { id: number; email: string; nickname: string };
  } catch (e) {
    console.error("[getAuthUser] JSON parse 실패:", e);
    return null;
  }
}
