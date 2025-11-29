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
  cover?: string | null;
};

type TripnoteCore = {
  noteId: number;
  travelDate: string;
  title?: string;
  trip: {
    tripId: number;
    title: string;
  };
};

type TripnoteItem = {
  tripnote: TripnoteCore;
  createdAt: string;
};

type TripnoteListResponse = {
  content: TripnoteItem[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  hasNext: boolean;
};

type TripnotePhoto = {
  photoId: number;
  originalUrl: string;
  coverUrl1200: string;
  thumbUrl320: string;
  detailUrl1024: string;
  createdAt: string;
  cover: boolean;
};

type TripnotePhotosResponse = {
  noteId: number;
  coverPhotoId: number;
  photos: TripnotePhoto[];
};

// 현재 로그인 유저 가져오기
async function getInitialMe(cookieHeader: string): Promise<Me | null> {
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

// 초기 여행 목록, 대표 이미지 SSR에서 계산
async function getInitialTrips(me: Me | null, cookieHeader: string): Promise<Trip[]> {
  if (!me) return [];

  const API_BASE_URL = process.env.BACKEND_BASE_URL;
  if (!API_BASE_URL) {
    console.error("[SSR] BACKEND_BASE_URL 이 설정되지 않았습니다.");
    return [];
  }

  try {
    // 여행 목록
    const tripsRes = await fetch(`${API_BASE_URL}/api/trips`, {
      method: "GET",
      headers: {
        cookie: cookieHeader,
        "X-User-Id": String(me.userId),
      },
      cache: "no-store",
    });

    if (!tripsRes.ok) {
      return [];
    }

    const rawTrips = (await tripsRes.json()) as ApiTrip[];
    if (rawTrips.length === 0) {
      return [];
    }

    // 트립노트 목록 (최신 100개 정도)
    const params = new URLSearchParams();
    params.set("page", "0");
    params.set("size", "100");
    params.set("sort", "createdAt,DESC");

    const notesRes = await fetch(
      `${API_BASE_URL}/api/trip-notes?${params.toString()}`,
      {
        method: "GET",
        headers: {
          cookie: cookieHeader,
          "X-User-Id": String(me.userId),
        },
        cache: "no-store",
      },
    );

    const coverByTripId = new Map<string, string>();

    if (notesRes.ok) {
      const notesJson = (await notesRes.json()) as TripnoteListResponse;

      // tripId -> 대표 noteId
      const noteIdByTripId = new Map<string, number>();
      for (const item of notesJson.content) {
        const tripIdKey = String(item.tripnote.trip.tripId);
        const noteId = item.tripnote.noteId;
        if (!noteIdByTripId.has(tripIdKey)) {
          noteIdByTripId.set(tripIdKey, noteId);
        }
      }

      const entries = Array.from(noteIdByTripId.entries()).slice(0, 30); // 🔹 SSR에서 너무 많이 안 부르도록 제한

      await Promise.all(
        entries.map(async ([tripIdKey, noteId]) => {
          try {
            const photosRes = await fetch(
              `${API_BASE_URL}/api/trip-notes/${noteId}/photos`,
              {
                method: "GET",
                headers: {
                  cookie: cookieHeader,
                  "X-User-Id": String(me.userId),
                },
                cache: "no-store",
              },
            );

            if (!photosRes.ok) return;

            const photosJson = (await photosRes.json()) as TripnotePhotosResponse;
            if (!photosJson.photos || photosJson.photos.length === 0) return;

            const coverPhoto =
              photosJson.photos.find((p) => p.cover) ?? photosJson.photos[0];

            const url =
              coverPhoto.thumbUrl320 ||
              coverPhoto.coverUrl1200 ||
              coverPhoto.detailUrl1024 ||
              coverPhoto.originalUrl;

            if (url) {
              coverByTripId.set(tripIdKey, url);
            }
          } catch (err) {
            console.error(
              `[SSR] GET /api/trip-notes/${noteId}/photos error:`,
              err,
            );
          }
        }),
      );
    }

    // Trip 배열 구성(cover)
    return rawTrips.map((t) => {
      const formattedDate = t.travelDate ? t.travelDate.replace(/-/g, ".") : "";
      const tripId = String(t.tripId);
      const cover = coverByTripId.get(tripId) ?? null;

      return {
        tripId,
        title: t.title,
        date: formattedDate,
        cover,
      };
    });
  } catch (e) {
    console.error("[SSR] /api/trips or /api/trip-notes error:", e);
    return [];
  }
}

export default async function HomePage() {
  const headersList = await headers();
  const cookieHeader = headersList.get("cookie") ?? "";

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
