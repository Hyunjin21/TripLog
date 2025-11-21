import HomePageClient from "@/components/home/HomePageClient";
import { headers } from "next/headers";

type Me = {
  userId: string | number;
  nickname: string;
};

type ApiTrip = {
  tripId: string | number;
  userId: string | number;
  title: string;
  travelDate: string;      
  createdAt: string; 
};

type Trip = {
  tripId: string;
  title: string;
  date: string; 
  cover: string;
};

// 현재 로그인 유저 가져오기
async function getInitialMe(
  cookieHeader: string,
): Promise<Me | null> {
  const API_BASE_URL = process.env.BACKEND_BASE_URL;
  if (!API_BASE_URL) {
    console.error("[SSR] BACKEND_BASE_URL 이 설정되지 않았습니다.");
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

    // 401/403 비로그인 처리
    if (!res.ok) {
      return null;
    }

    const data = (await res.json()) as any;

    return {
      userId: data.id,
      nickname: data.nickname,
    };
  } catch (e) {
    console.error("[SSR] /api/user error:", e);
    return null;
  }
}

// 초기 여행 목록 가져오기
async function getInitialTrips(
  me: Me | null,
  cookieHeader: string,
): Promise<Trip[]> {
  if (!me) return [];

  const API_BASE_URL = process.env.BACKEND_BASE_URL;
  if (!API_BASE_URL) {
    console.error("[SSR] BACKEND_BASE_URL 이 설정되지 않았습니다.");
    return [];
  }

  try {
    const res = await fetch(`${API_BASE_URL}/api/trips`, {
      method: "GET",
      headers: {
        cookie: cookieHeader,
        "X-User-Id": String(me.userId),
      },
      cache: "no-store",
    });

    if (!res.ok) {
      return [];
    }

    const raw = (await res.json()) as ApiTrip[];

    return raw.map((t) => {
      const formattedDate = t.travelDate
        ? t.travelDate.replace(/-/g, ".")
        : "";

      return {
        tripId: String(t.tripId),
        title: t.title,
        date: formattedDate,
        cover: "/images/BackgroundImage.jpg",
      };
    });

  } catch (e) {
    console.error("[SSR] /api/trips error:", e);
    return [];
  }
}

export default async function HomePage() {
  const headersList = await headers();
  const cookieHeader = headersList.get("cookie") ?? "";

  // isLoggedIn=true 쿠키가 없으면 비로그인 처리
  const hasLoginHint = cookieHeader
    .split(";")
    .some((c) => c.trim().startsWith("isLoggedIn=true"));

  let me: Me | null = null;
  let trips: Trip[] = [];

  if (hasLoginHint) {
    me = await getInitialMe(cookieHeader);
    trips = await getInitialTrips(me, cookieHeader);
  }

  return <HomePageClient initialMe={me} initialTrips={trips} />;
}
