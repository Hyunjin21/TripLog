import { headers } from "next/headers";
import HeaderClient, { User } from "./HeaderClient";

const API_BASE_URL = process.env.BACKEND_BASE_URL;

async function getInitialUser(cookieHeader: string): Promise<User | null> {
  if (!API_BASE_URL) {
    console.error("[Header] BACKEND_BASE_URL 이 설정되지 않았습니다.");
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
      // 비로그인 / 에러 처리
      if (res.status !== 401 && res.status !== 403) {
        console.error("[Header] /api/user 실패 (status:", res.status, ")");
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
    console.error("[Header] /api/user 호출 오류:", e);
    return null;
  }
}

export default async function Header() {
  const headersList = await headers();
  const cookieHeader = headersList.get("cookie") ?? "";

  // 로그인 힌트 쿠키에 의존하지 말고, 그냥 /api/user를 한 번 호출
  const initialUser = await getInitialUser(cookieHeader);

  return <HeaderClient initialUser={initialUser} />;
}
