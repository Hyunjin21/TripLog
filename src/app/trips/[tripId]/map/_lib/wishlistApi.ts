"use client";

import type { Place } from "@/app/trips/_types/place";

type WishlistApiItem = {
  wishlistId: string; // 백엔드에서 number면 number로 바꿔도 됨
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
  const res = await fetch(`/api/trips/${tripId}/wishlist`, {
    cache: "no-store",
    credentials: "include", // 🔸 쿠키로 인증하는 경우 필수
  });

  if (!res.ok) {
    console.error("[wishlist GET error]", await res.text());
    throw new Error("위시리스트 조회 실패");
  }

  const data: WishlistApiItem[] = await res.json();

  return data.map((item) => ({
    wishlistId: String(item.wishlistId),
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
      wishlistItemId: Number(item.wishlistId),
    },
  }));
}

/**
 * 2) Place[]만 필요할 때
 *    (지도 / 리스트에서 장소 정보만 쓸 때)
 */
// export async function getWishlistPlaces(tripId: number): Promise<Place[]> {
//   // 👉 위에서 만든 getWishlistEntries 재사용해서 일관성 유지
//   const entries = await getWishlistEntries(tripId);
//   return entries.map((e) => e.place);
// }
export async function getWishlistPlaces(tripId: number): Promise<Place[]> {
  const res = await fetch(`/api/trips/${tripId}/wishlist`, {
    cache: "no-store",
    credentials: "include",
  });
  if (!res.ok) throw new Error("위시리스트 조회 실패");

  const data: WishlistApiItem[] = await res.json();

  return data.map((item) => ({
    id: item.place.kakaoPlaceId,
    name: item.place.name,
    address: item.place.address,
    category: item.place.category,
    lat: item.place.lat,
    lng: item.place.lng,
    thumbnailUrl: item.place.imageUrl,
    wishlistItemId: Number(item.wishlistId), // 🔹 여기가 핵심
  }));
}

/**
 * 3) Place 하나를 위시리스트에 추가 (DB 저장)
 *
 * 요청 스펙:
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
    phone: "", // 나중에 필요하면 Kakao 응답에서 채우기
  };

  const res = await fetch(`/api/trips/${tripId}/wishlist`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include", // 🔸 인증 쿠키 보내기
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    console.error("[wishlist POST error]", await res.text());
    throw new Error("위시리스트 추가 실패");
  }
}

export async function deleteWishlistItem(
  tripId: number,
  wishlistItemId: number
): Promise<void> {
  const res = await fetch(
    `/api/trips/${tripId}/wishlist/${wishlistItemId}`,
    {
      method: "DELETE",
      credentials: "include",
    }
  );

  if (!res.ok) {
    console.error("[wishlist DELETE error]", await res.text());
    throw new Error("위시리스트 삭제 실패");
  }
}
