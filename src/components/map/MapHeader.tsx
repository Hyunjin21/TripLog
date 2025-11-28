import { headers } from "next/headers";
import MapHeaderClient, { User } from "./MapHeaderClient";

const API_BASE_URL = process.env.BACKEND_BASE_URL;

async function getInitialUser(cookieHeader: string): Promise<User | null> {
  if (!API_BASE_URL) {
    console.error("[MapHeader] BACKEND_BASE_URL 이 설정되지 않았습니다.");
    return null;
  }

  try {
    const res = await fetch(`${API_BASE_URL}/api/user`, {
      method: "GET",
      headers: {
        cookie: cookieHeader,
      },
      cache: "no-store",
    });

    if (!res.ok) {
      if (res.status !== 401 && res.status !== 403) {
        console.error("[MapHeader] /api/user 실패 (status:", res.status, ")");
      }
      return null;
    }

    const data = (await res.json()) as any;

    const user: User = {
      id: data.id,
      email: data.email,
      nickname: data.nickname,
      provider: data.provider,
      emailVerified: data.emailVerified,
      createdAt: data.createdAt,
    };

    return user;
  } catch (e) {
    console.error("[MapHeader] /api/user 호출 오류:", e);
    return null;
  }
}

export default async function MapHeader() {
  const headersList = await headers();
  const cookieHeader = headersList.get("cookie") ?? "";

  const hasLoginHint = cookieHeader
    .split(";")
    .some((c) => c.trim().startsWith("isLoggedIn=true"));

  let initialUser: User | null = null;

  if (hasLoginHint) {
    initialUser = await getInitialUser(cookieHeader);
  }

  return <MapHeaderClient initialUser={initialUser} />;
}
