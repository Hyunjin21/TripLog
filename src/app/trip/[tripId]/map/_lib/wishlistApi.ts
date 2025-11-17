// src/app/trip/[tripId]/map/_lib/wishlistApi.ts
import type { Place } from "@/app/trip/_types/place";

/**
 * 🔹 백엔드 GET /api/trip/{tripId}/wishlist 응답 형태
 *
 * 예시:
 * {
 *   "wishlistId": 1,
 *   "tripId": 1,
 *   "status": "ACTIVE",
 *   "place": {
 *     "placeId": "1",
 *     "kakaoPlaceId": "27338954",
 *     "name": "해운대 해수욕장",
 *     "category": "관광지",
 *     "address": "부산광역시 해운대구 우동",
 *     "lat": 35.1586988,
 *     "lng": 129.160384,
 *     "imageUrl": "https://example.com/image.jpg",
 *     "phone": "051-123-4567"
 *   },
 *   "createdAt": "2024-11-15T13:00:00"
 * }
 */
type WishlistApiItem = {
  wishlistId: string;
  tripId: number;
  status: string;
  place: {
    placeId: string;
    kakaoPlaceId: string;
    name: string;
    category: string;
    address: string;
    lat: number;
    lng: number;
    imageUrl?: string;
    phone?: string;
  };
  createdAt: string;
};

// 화면/로직에서 쓰기 좋은 형태
export type WishlistEntry = {
  wishlistId: string;
  place: Place;
  createdAt: string;
};

/**
 * 1) 위시리스트 조회: DB → WishlistEntry[]
 */
export async function getWishlistEntries(
  tripId: number
): Promise<WishlistEntry[]> {
  const res = await fetch(`/api/trip/${tripId}/wishlist`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error("위시리스트 조회 실패");

  const data: WishlistApiItem[] = await res.json();

  return data.map((item) => ({
    wishlistId: item.wishlistId,
    createdAt: item.createdAt,
    place: {
      // 🔸 프론트 Place.id는 kakaoPlaceId로 맞춰두는 게 검색/마커랑 일관됨
      id: item.place.kakaoPlaceId,
      name: item.place.name,
      address: item.place.address,
      category: item.place.category,
      lat: item.place.lat,
      lng: item.place.lng,
      thumbnailUrl: item.place.imageUrl,
    },
  }));
}

/**
 * 2) Place[]만 필요할 때
 */
export async function getWishlistPlaces(tripId: number): Promise<Place[]> {
  const entries = await getWishlistEntries(tripId);
  return entries.map((e) => e.place);
}

/**
 * 3) Place 하나를 위시리스트에 추가 (DB 저장)
 *
 * 🔥 새 스펙:
 * {
 *   "kakaoPlaceId": "27338954",
 *   "name": "해운대 해수욕장",
 *   "category": "관광지",
 *   "address": "부산광역시 해운대구 우동",
 *   "lat": 35.1586988,
 *   "lng": 129.160384,
 *   "imageUrl": "https://example.com/image.jpg",
 *   "phone": "051-123-4567"
 * }
 */
export async function addWishlistPlace(
  tripId: number,
  place: Place
): Promise<void> {
  const body = {
    kakaoPlaceId: place.id,
    name: place.name,
    category: place.category ?? "",
    address: place.address ?? "",
    lat: place.lat ?? null,
    lng: place.lng ?? null,
    imageUrl: place.thumbnailUrl ?? "",
    phone: "", // 지금은 없음: 나중에 카카오 응답에서 꺼내고 싶으면 여기 채우면 됨
  };

  const res = await fetch(`/api/trip/${tripId}/wishlist`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    console.error("[wishlist POST error]", await res.text());
    throw new Error("위시리스트 추가 실패");
  }
}
