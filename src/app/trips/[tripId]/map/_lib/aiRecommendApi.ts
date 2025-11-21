// // import type { Place } from "@/app/trips/_types/place";

// // type BackendPlace = {
// //   placeName: string;
// //   reason: string;
// //   category: string;
// //   address: string;
// //   roadAddress: string;
// //   latitude: number;
// //   longitude: number;
// //   phone: string;
// //   placeUrl: string;
// //   externalPlaceId: string;
// // };

// // // ✅ BASE_URL 마지막 슬래시(/) 제거해서 중복 방지
// // const RAW_BASE = process.env.NEXT_PUBLIC_BACKEND_URL ?? "";
// // const BACKEND_BASE_URL = RAW_BASE.replace(/\/$/, "");

// // export async function recommendPlacesAI(
// //   tripId: string,
// //   location: string,
// //   count: number
// // ): Promise<Place[]> {
// //   // ⚠️ 여기 path를 스웨거랑 정확히 맞춰야 해
// //   const url = `${BACKEND_BASE_URL}/api/trips/${tripId}/ai/recommend-places`;

// //   console.log("[AI] 백엔드 요청 URL:", url);
// //   console.log("[AI] body:", { location, count });

// //   const res = await fetch(url, {
// //     method: "POST",
// //     headers: { "Content-Type": "application/json" },
// //     body: JSON.stringify({ location, count }),
// //   });

// //   if (!res.ok) {
// //     const text = await res.text();
// //     console.error("[AI] backend error status:", res.status);
// //     console.error("[AI] backend error body:", text);
// //     throw new Error(`AI 추천 API 실패 (status ${res.status})`);
// //   }

// //   const data: BackendPlace[] = await res.json();

// //   return (data ?? []).map((p) => ({
// //     id: p.externalPlaceId,
// //     name: p.placeName,
// //     address: p.address,
// //     category: p.category,
// //     lat: p.latitude,
// //     lng: p.longitude,
// //   }));
// // }

// import type { Place } from "@/app/trips/_types/place";

// type BackendPlace = {
//   placeName: string;
//   reason: string;
//   category: string;
//   address: string;
//   roadAddress: string;
//   latitude: number;
//   longitude: number;
//   phone: string;
//   placeUrl: string;
//   externalPlaceId: string;
// };

// export async function recommendPlacesAI(
//   tripId: string,
//   location: string,
//   count: number
// ): Promise<Place[]> {
//   // 🔹 프론트에서는 항상 Next API만 호출 (3000)
//   const url = `/api/trips/${tripId}/ai/recommend-places`;

//   console.log("[AI] 프론트 → Next API URL:", url);
//   console.log("[AI] body:", { location, count });

//   const res = await fetch(url, {
//     method: "POST",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify({ location, count }),
//   });

//   if (!res.ok) {
//     const text = await res.text();
//     console.error("[AI] backend error status:", res.status);
//     console.error("[AI] backend error body:", text);
//     throw new Error(`AI 추천 API 실패 (status ${res.status})`);
//   }

//   const data: BackendPlace[] = await res.json();

//   return (data ?? []).map((p) => ({
//     id: p.externalPlaceId,
//     name: p.placeName,
//     address: p.address,
//     category: p.category,
//     lat: p.latitude,
//     lng: p.longitude,
//   }));
// }


import type { Place } from "@/app/trips/_types/place";

type BackendPlace = {
  placeName: string;
  reason: string;
  category: string;
  address: string;
  roadAddress: string;
  latitude: number;
  longitude: number;
  phone: string;
  placeUrl: string;
  externalPlaceId: string;
};

export async function recommendPlacesAI(
  tripId: string,
  location: string,
  count: number
): Promise<Place[]> {
  const url = `/api/trips/${tripId}/ai/recommend-places`;

  console.log("[AI] 프론트 → Next API URL:", url);
  console.log("[AI] body:", { location, count });

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ location, count }),
  });

  if (!res.ok) {
    const text = await res.text();
    console.error("[AI] backend error status:", res.status);
    console.error("[AI] backend error body:", text);
    throw new Error(`AI 추천 API 실패 (status ${res.status})`);
  }

  const data: BackendPlace[] = await res.json();

  return (data ?? []).map((p) => ({
    id: p.externalPlaceId,
    name: p.placeName,
    address: p.address,
    category: p.category,
    lat: p.latitude,
    lng: p.longitude,
  }));
}
