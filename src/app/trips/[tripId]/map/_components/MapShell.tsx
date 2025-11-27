// // "use client";

// // import { useRef, useState, useEffect } from "react";
// // import { useRouter } from "next/navigation";
// // import LeftDock from "./LeftDock";
// // import RightDock from "./RightDock";
// // import MapCanvas, { MapHandle } from "./MapCanvas";
// // import type { Place } from "@/app/trips/_types/place";
// // import { usePanelStore } from "../_stores/usePanelStore";
// // import { recommendPlacesAI } from "../_lib/aiRecommendApi";
// // import { buildInfoWindowHtml } from "../_lib/buildInfoWindowHtml";


// // type Props = {
// //   tripId: string;
// //   tripTitle: string;
// //   travelDate: string; // 🔁 date → travelDate (YYYY-MM-DD)
// // };

// // type AIScheduleItem = {
// //   visitOrder: number;
// //   wishlistId?: number;
// //   placeName: string;
// //   lat: number;
// //   lng: number;
// //   arrivalTime?: string;
// //   durationMinutes?: number;
// //   aiComment?: string;
// // };

// // // 🔹 백엔드 /api/trips/{tripId}/schedules 응답 타입
// // type ScheduleResponse = {
// //   scheduleId: number;
// //   travelDate: string;
// //   place: {
// //     placeId: string;
// //     kakaoPlaceId: string;
// //     name: string;
// //     category: string;
// //     address: string;
// //     lat: number;
// //     lng: number;
// //     imageUrl: string;
// //     phone: string;
// //   };
// // };

// // // 🔹 간단한 sleep 유틸 (마커 사이 간격용)
// // function sleep(ms: number) {
// //   return new Promise((resolve) => setTimeout(resolve, ms));
// // }

// // export default function MapShell({ tripId, tripTitle, travelDate }: Props) {
// //   const mapRef = useRef<MapHandle | null>(null);
// //   const { toggle, panels } = usePanelStore();
// //    const router = useRouter();                            // ✅ 추가

// //   const [aiCandidates, setAiCandidates] = useState<Place[]>([]);
// //   const [wishlistPlaces, setWishlistPlaces] = useState<Place[]>([]);
// //   const [todayItems, setTodayItems] = useState<Place[]>([]);

// //   // 🔥 AI 일정 애니메이션 세션 id (새 일정이 오면 이전 애니메이션 중단용)
// //   const animationIdRef = useRef(0);

// //   // ✅ 페이지 들어왔을 때 오늘의 일정 불러오기
// //   useEffect(() => {
// //     async function fetchTodaySchedules() {
// //       try {
// //         const res = await fetch(`/api/trips/${tripId}/schedules`, {
// //           method: "GET",
// //           credentials: "include",
// //         });

// //         if (!res.ok) {
// //           console.error(
// //             "[MapShell] /api/trips/{tripId}/schedules 실패",
// //             res.status,
// //             await res.text()
// //           );
// //           return;
// //         }

// //         const data: ScheduleResponse[] = await res.json();
// //         console.log("[MapShell] schedules 응답 =", data); // 🔍 디버깅용


// //         // ❌ 필터 없이 백엔드가 준 순서 그대로 사용
// //         const todays: Place[] = data.map((s) => ({
// //         id: String(s.place.placeId),
// //         name: s.place.name,
// //         address: s.place.address,
// //         category: s.place.category,
// //         lat: s.place.lat,
// //         lng: s.place.lng,
// //         thumbnailUrl: s.place.imageUrl,
// //       }));

// //         console.log("[MapShell] todayItems length =", todays.length);
// //         setTodayItems(todays);
// //       } catch (e) {
// //         console.error("[MapShell] 오늘 일정 불러오기 중 에러", e);
// //       }
// //     }

// //     fetchTodaySchedules();
// //   }, [tripId]);

// //   // ✅ 위시리스트 상태가 바뀔 때마다 초록 마커로 반영
// //   useEffect(() => {
// //     if (!mapRef.current) return;

// //     const points = wishlistPlaces
// //       .filter((p) => p.lat && p.lng)
// //       .map((p) => ({
// //         lat: p.lat as number,
// //         lng: p.lng as number,
// //         // ⭐ 말풍선에 들어갈 정보
// //         info: {
// //           name: p.name,
// //           category: p.category,
// //           address: p.address,
// //           thumbnailUrl: p.thumbnailUrl, 
// //           // status, hours를 Place에 추가하면 여기서 연결하면 됨
// //         },
// //       }));

// //     // 위시리스트가 없으면 그냥 다 지우기만
// //     if (!points.length) {
// //       mapRef.current.clearWishlistMarkers?.();
// //       return;
// //     }

// //     // 🔥 초록색 위시리스트 마커들 한 번에 세팅
// //     mapRef.current.setWishlistMarkers(points, false); // fitBounds는 false (원하면 true로 바꿔도 됨)
// //   }, [wishlistPlaces]);

// //   function waitKakaoServices(timeoutMs = 4000): Promise<boolean> {
// //     return new Promise((resolve) => {
// //       const start = Date.now();
// //       const tick = () => {
// //         const ok = !!(window as any)?.kakao?.maps?.services;
// //         if (ok) return resolve(true);
// //         if (Date.now() - start > timeoutMs) return resolve(false);
// //         requestAnimationFrame(tick);
// //       };
// //       tick();
// //     });
// //   }

// //   // function handleCreateTodayNote(items: Place[]) {
// //   //   // 1) 장소 리스트를 세션에 저장
// //   //   if (typeof window !== "undefined") {
// //   //     const payload = items.map((p) => ({
// //   //       id: p.id,
// //   //       name: p.name,
// //   //       address: p.address,
// //   //       category: p.category,
// //   //       lat: p.lat,
// //   //       lng: p.lng,
// //   //       thumbnailUrl: p.thumbnailUrl,
// //   //     }));

// //   //     const key = `triplog:tripnote:${tripId}:${travelDate}`;
// //   //     sessionStorage.setItem(key, JSON.stringify(payload));
// //   //     // 필요하면 사용 후 삭제도 가능 (작성 완료 시)
// //   //   }

// //   //   // 2) 트립노트 작성 페이지로 이동 (예: /trips/[tripId]/notes/new)
// //   //   router.push(`/trips/${tripId}/notes/new?travelDate=${travelDate}`);
// //   // }

// //   function handleCreateTodayNote(items: Place[]) {
// //   if (typeof window !== "undefined") {
// //     const payload = {
// //       travelDate,   // 여기 날짜도 넣어줌
// //       places: items.map((p) => ({
// //         id: p.id,
// //         name: p.name,
// //         address: p.address,
// //         category: p.category,
// //         lat: p.lat,
// //         lng: p.lng,
// //         thumbnailUrl: p.thumbnailUrl,
// //       })),
// //     };

// //     const key = `triplog:tripnote:${tripId}`;
// //     sessionStorage.setItem(key, JSON.stringify(payload));
// //   }

// //   router.push(`/trips/${tripId}/tripnotes/new`);
// // }

// //   // ① 카카오 키워드 검색
// //   async function onSearchPlaces(q: string): Promise<Place[]> {
// //     const ready = await waitKakaoServices(5000);
// //     if (!ready) return [];

// //     const kakao = (window as any).kakao;
// //     if (!kakao?.maps?.services) return [];

// //     const ps = new kakao.maps.services.Places();

// //     const results: Place[] = await new Promise((resolve) => {
// //       ps.keywordSearch(
// //         q,
// //         (data: any[], status: string) => {
// //           if (status !== kakao.maps.services.Status.OK) {
// //             resolve([]);
// //             return;
// //           }
// //           const mapped = data.map((d) => ({
// //             id: d.id?.toString() ?? `${d.place_name}-${d.x}-${d.y}`,
// //             name: d.place_name,
// //             address: d.road_address_name || d.address_name,
// //             category: d.category_name?.split(" > ")[0],
// //             lat: parseFloat(d.y),
// //             lng: parseFloat(d.x),
// //           })) as Place[];
// //           resolve(mapped);
// //         }
// //       );
// //     });

// //     // 지도에 (파란) 검색 마커 반영
// //     if (results.length > 0 && mapRef.current) {
// //       const ptsWithInfo = results
// //         .filter((p) => p.lat && p.lng)
// //         .map((p) => ({
// //           lat: p.lat as number,
// //           lng: p.lng as number,
// //           info: {
// //             name: p.name,
// //             category: p.category,
// //             address: p.address,
// //             thumbnailUrl: p.thumbnailUrl,
// //           },
// //         }));

// //       mapRef.current.clearMarkers();
// //       mapRef.current.setMarkers(ptsWithInfo, false);

// //       const pts = ptsWithInfo.map(({ lat, lng }) => ({ lat, lng }));

// //       if (pts.length === 1) {
// //         mapRef.current.setCenter(pts[0], 4);
// //       } else if (pts.length > 1) {
// //         mapRef.current.fitBounds(pts);
// //       }
// //     }

// //     return results;
// //   }

// //   // // ② 리스트에서 선택 시 지도 이동 (파란 마커 + 포커싱)
// //   // function onSelectPlace(p: Place) {
// //   //   if (!p.lat || !p.lng || !mapRef.current) return;

// //   //   mapRef.current.setCenter({ lat: p.lat, lng: p.lng }, 4);
// //   //   mapRef.current.addMarker(
// //   //     { lat: p.lat, lng: p.lng },
// //   //     {
// //   //       name: p.name,
// //   //       category: p.category,
// //   //       address: p.address,
// //   //       thumbnailUrl: p.thumbnailUrl,
// //   //     },
// //   //     "search" // 🔵 검색 마커
// //   //   );
// //   // }

// //   function onSelectPlace(p: Place) {
// //   if (!p.lat || !p.lng || !mapRef.current) return;

// //   const info = {
// //     name: p.name,
// //     category: p.category,
// //     address: p.address,
// //     thumbnailUrl: p.thumbnailUrl,
// //   };

// //   // 1) 해당 장소로 포커싱 + 줌
// //   mapRef.current.setCenter({ lat: p.lat, lng: p.lng }, 4);

// //   // (선택) 이전 검색 마커들 지우고 하나만 남기고 싶으면 활성화
// //   // mapRef.current.clearMarkers();

// //   // 2) 마커 찍기
// //   mapRef.current.addMarker(
// //     { lat: p.lat, lng: p.lng },
// //     info,
// //     "search" // 🔵 검색 마커
// //   );

// //   // 3) 말풍선 HTML 만들어서 바로 오픈
// //   const html = buildInfoWindowHtml(info);
// //   mapRef.current.openInfoWindow(
// //     { lat: p.lat, lng: p.lng },
// //     html
// //   );
// // }


// //   // ③ 위시리스트 → AI 후보로 올림
// //   function handleAskAIFromWishlist(selected: Place[]) {
// //     setAiCandidates(selected);

// //     if (!panels.chatbot.open) {
// //       toggle("chatbot");
// //     }
// //   }

// //   // ④ SSE로 받은 일정 → 지도에 마커 "순차적으로" 표시 (🔴 AI 마커)
// // function handleScheduleFromAI(items: AIScheduleItem[]) {
// //   const map = mapRef.current;
// //   if (!map) return;

// //   const valid = items
// //     .filter(
// //       (i) =>
// //         typeof i.lat === "number" &&
// //         typeof i.lng === "number" &&
// //         !Number.isNaN(i.lat) &&
// //         !Number.isNaN(i.lng)
// //     )
// //     .sort((a, b) => (a.visitOrder ?? 0) - (b.visitOrder ?? 0))
// //     .map((i) => ({
// //       lat: i.lat,
// //       lng: i.lng,
// //       info: {
// //         name: `${i.visitOrder}. ${i.placeName}`,
// //       },
// //     }));

// //   if (!valid.length) return;

// //   // 이전 검색/AI 마커 제거
// //   map.clearMarkers();

// //   // 🔹 1) 일단 전체 동선 기준으로 한 번 줌 아웃해서 "모든 마커가 보이는 상태" 만들기
// //   const boundsPoints = valid.map((p) => ({ lat: p.lat, lng: p.lng }));
// //   map.fitBounds(boundsPoints);

// //   // 새 애니메이션 세션 id
// //   const myId = ++animationIdRef.current;

// //   // 🔹 2) 순차적으로 마커를 찍되, 찍을 때마다 다시 전체 bounds 맞춰주기
// //   //     → 애니메이션이 진행되어도 항상 전체 루트가 화면 안에 들어오도록
// //   (async () => {
// //     const visited: { lat: number; lng: number }[] = [];

// //     for (const p of valid) {
// //       if (!mapRef.current || animationIdRef.current !== myId) return;

// //       visited.push({ lat: p.lat, lng: p.lng });

// //       mapRef.current.addMarker(
// //         { lat: p.lat, lng: p.lng },
// //         p.info,
// //         "ai" // 🔴 챗봇 일정 마커
// //       );

// //       // ⭐ 여기서 계속 전체 경로(or 지금까지 찍힌 경로)에 맞춰서 카메라 조정
// //       mapRef.current.fitBounds(boundsPoints);
// //       // 또는 점점 확장되게 하고 싶으면:
// //       // mapRef.current.fitBounds(visited);

// //       await sleep(700);
// //     }
// //   })();
// // }

// //   // ④ SSE로 받은 일정 → 지도에 마커 "순차적으로" 표시 (🔴 AI 마커)
// //   // function handleScheduleFromAI(items: AIScheduleItem[]) {
// //   //   const map = mapRef.current;
// //   //   if (!map) return;

// //   //   const valid = items
// //   //     .filter(
// //   //       (i) =>
// //   //         typeof i.lat === "number" &&
// //   //         typeof i.lng === "number" &&
// //   //         !Number.isNaN(i.lat) &&
// //   //         !Number.isNaN(i.lng)
// //   //     )
// //   //     .sort((a, b) => (a.visitOrder ?? 0) - (b.visitOrder ?? 0))
// //   //     .map((i) => ({
// //   //       lat: i.lat,
// //   //       lng: i.lng,
// //   //       info: {
// //   //         // 말풍선 제목: "1. 오설록 티 뮤지엄" 이런 느낌
// //   //         name: `${i.visitOrder}. ${i.placeName}`,
// //   //         // 나중에 backend가 주소/카테고리/영업시간 주면 여기서 붙이면 됨
// //   //       },
// //   //     }));

// //   //   if (!valid.length) return;

// //   //   // 이전 검색/AI 마커 제거
// //   //   map.clearMarkers();

// //   //   // 전체 동선 보이게 bounds 맞추기
// //   //   const boundsPoints = valid.map((p) => ({ lat: p.lat, lng: p.lng }));
// //   //   map.fitBounds(boundsPoints);

// //   //   // 새 애니메이션 세션 id
// //   //   const myId = ++animationIdRef.current;

// //   //   // 순차적으로 🔴 마커 찍기
// //   //   (async () => {
// //   //     for (const p of valid) {
// //   //       if (!mapRef.current || animationIdRef.current !== myId) return;

// //   //       mapRef.current.addMarker(
// //   //         { lat: p.lat, lng: p.lng },
// //   //         p.info,
// //   //         "ai" // 🔴 챗봇 일정 마커
// //   //       );
// //   //       await sleep(700);
// //   //     }
// //   //   })();
// //   // }

// //   return (
// //     <main className="relative h-[calc(100vh)] w-full overflow-hidden">
// //       <div className="absolute inset-0">
// //         <MapCanvas
// //           ref={mapRef}
// //           center={{ lat: 37.4979, lng: 127.0276 }} // 강남역
// //           level={5}
// //         />
// //       </div>

// //       <LeftDock
// //         tripId={tripId}
// //         tripTitle={tripTitle}
// //         travelDate={travelDate}
// //         todayItems={todayItems}      
// //         onSearchPlaces={onSearchPlaces}
// //         onSelectPlace={onSelectPlace}
// //         onWishlistChange={setWishlistPlaces}
// //         onAIRecommend={(q) => recommendPlacesAI(tripId, q, 3)}
// //         onAskAIFromWishlist={handleAskAIFromWishlist}
// //         onCreateTodayNote={handleCreateTodayNote}
// //       />

// //       <RightDock
// //         tripId={tripId}
// //         travelDate={travelDate}
// //         candidates={aiCandidates}
// //         todayItems={todayItems}
// //         onTodayItemsChange={setTodayItems}
// //         onScheduleFromAI={handleScheduleFromAI}
// //       />
// //     </main>
// //   );
// // }


// "use client";

// import { useRef, useState, useEffect, useCallback } from "react";
// import { useRouter } from "next/navigation";
// import LeftDock from "./LeftDock";
// import RightDock from "./RightDock";
// import MapCanvas, { MapHandle } from "./MapCanvas";
// import type { Place } from "@/app/trips/_types/place";
// import { usePanelStore } from "../_stores/usePanelStore";
// import { recommendPlacesAI } from "../_lib/aiRecommendApi";
// import { buildInfoWindowHtml } from "../_lib/buildInfoWindowHtml";

// type Props = {
//   tripId: string;
//   tripTitle: string;
//   travelDate: string; // 🔁 date → travelDate (YYYY-MM-DD)
// };

// type AIScheduleItem = {
//   visitOrder: number;
//   wishlistId?: number;
//   placeName: string;
//   lat: number;
//   lng: number;
//   arrivalTime?: string;
//   durationMinutes?: number;
//   aiComment?: string;
// };

// // 🔹 백엔드 /api/trips/{tripId}/schedules 응답 타입
// type ScheduleResponse = {
//   scheduleId: number;
//   travelDate: string;
//   place: {
//     placeId: string;
//     kakaoPlaceId: string;
//     name: string;
//     category: string;
//     address: string;
//     lat: number;
//     lng: number;
//     imageUrl: string;
//     phone: string;
//   };
// };

// // 🔹 간단한 sleep 유틸 (마커 사이 간격용)
// function sleep(ms: number) {
//   return new Promise((resolve) => setTimeout(resolve, ms));
// }

// export default function MapShell({ tripId, tripTitle, travelDate }: Props) {
//   const mapRef = useRef<MapHandle | null>(null);
//   const { toggle, panels } = usePanelStore();
//   const router = useRouter();

//   const [aiCandidates, setAiCandidates] = useState<Place[]>([]);
//   const [wishlistPlaces, setWishlistPlaces] = useState<Place[]>([]);
//   const [todayItems, setTodayItems] = useState<Place[]>([]);

//   // 🔥 AI 일정 애니메이션 세션 id (새 일정이 오면 이전 애니메이션 중단용)
//   const animationIdRef = useRef(0);

//   // 🔁 오늘 일정 재사용용 fetch 함수
//   const fetchTodaySchedules = useCallback(async () => {
//     try {
//       const res = await fetch(`/api/trips/${tripId}/schedules`, {
//         method: "GET",
//         credentials: "include",
//       });

//       if (!res.ok) {
//         console.error(
//           "[MapShell] /api/trips/{tripId}/schedules 실패",
//           res.status,
//           await res.text()
//         );
//         return;
//       }

//       const data: ScheduleResponse[] = await res.json();
//       console.log("[MapShell] schedules 응답 =", data); // 🔍 디버깅용

//       // ❌ 필터 없이 백엔드가 준 순서 그대로 사용
//       const todays: Place[] = data.map((s) => ({
//         id: String(s.place.placeId),
//         name: s.place.name,
//         address: s.place.address,
//         category: s.place.category,
//         lat: s.place.lat,
//         lng: s.place.lng,
//         thumbnailUrl: s.place.imageUrl,
//       }));

//       console.log("[MapShell] todayItems length =", todays.length);
//       setTodayItems(todays);
//     } catch (e) {
//       console.error("[MapShell] 오늘 일정 불러오기 중 에러", e);
//     }
//   }, [tripId]);

//   // ✅ 페이지 들어왔을 때 오늘의 일정 불러오기
//   useEffect(() => {
//     fetchTodaySchedules();
//   }, [fetchTodaySchedules]);

//   // ✅ 위시리스트 상태가 바뀔 때마다 초록 마커로 반영
//   useEffect(() => {
//     if (!mapRef.current) return;

//     const points = wishlistPlaces
//       .filter((p) => p.lat && p.lng)
//       .map((p) => ({
//         lat: p.lat as number,
//         lng: p.lng as number,
//         // ⭐ 말풍선에 들어갈 정보
//         info: {
//           name: p.name,
//           category: p.category,
//           address: p.address,
//           thumbnailUrl: p.thumbnailUrl,
//         },
//       }));

//     // 위시리스트가 없으면 그냥 다 지우기만
//     if (!points.length) {
//       mapRef.current.clearWishlistMarkers?.();
//       return;
//     }

//     // 🔥 초록색 위시리스트 마커들 한 번에 세팅
//     mapRef.current.setWishlistMarkers(points, false);
//   }, [wishlistPlaces]);

//   function waitKakaoServices(timeoutMs = 4000): Promise<boolean> {
//     return new Promise((resolve) => {
//       const start = Date.now();
//       const tick = () => {
//         const ok = !!(window as any)?.kakao?.maps?.services;
//         if (ok) return resolve(true);
//         if (Date.now() - start > timeoutMs) return resolve(false);
//         requestAnimationFrame(tick);
//       };
//       tick();
//     });
//   }

//   function handleCreateTodayNote(items: Place[]) {
//     if (typeof window !== "undefined") {
//       const payload = {
//         travelDate,
//         places: items.map((p) => ({
//           id: p.id,
//           name: p.name,
//           address: p.address,
//           category: p.category,
//           lat: p.lat,
//           lng: p.lng,
//           thumbnailUrl: p.thumbnailUrl,
//         })),
//       };

//       const key = `triplog:tripnote:${tripId}`;
//       sessionStorage.setItem(key, JSON.stringify(payload));
//     }

//     router.push(`/trips/${tripId}/tripnotes/new`);
//   }

//   // ① 카카오 키워드 검색
//   async function onSearchPlaces(q: string): Promise<Place[]> {
//     const ready = await waitKakaoServices(5000);
//     if (!ready) return [];

//     const kakao = (window as any).kakao;
//     if (!kakao?.maps?.services) return [];

//     const ps = new kakao.maps.services.Places();

//     const results: Place[] = await new Promise((resolve) => {
//       ps.keywordSearch(
//         q,
//         (data: any[], status: string) => {
//           if (status !== kakao.maps.services.Status.OK) {
//             resolve([]);
//             return;
//           }
//           const mapped = data.map((d) => ({
//             id: d.id?.toString() ?? `${d.place_name}-${d.x}-${d.y}`,
//             name: d.place_name,
//             address: d.road_address_name || d.address_name,
//             category: d.category_name?.split(" > ")[0],
//             lat: parseFloat(d.y),
//             lng: parseFloat(d.x),
//           })) as Place[];
//           resolve(mapped);
//         }
//       );
//     });

//     // 지도에 (파란) 검색 마커 반영
//     if (results.length > 0 && mapRef.current) {
//       const ptsWithInfo = results
//         .filter((p) => p.lat && p.lng)
//         .map((p) => ({
//           lat: p.lat as number,
//           lng: p.lng as number,
//           info: {
//             name: p.name,
//             category: p.category,
//             address: p.address,
//             thumbnailUrl: p.thumbnailUrl,
//           },
//         }));

//       mapRef.current.clearMarkers();
//       mapRef.current.setMarkers(ptsWithInfo, false);

//       const pts = ptsWithInfo.map(({ lat, lng }) => ({ lat, lng }));

//       if (pts.length === 1) {
//         mapRef.current.setCenter(pts[0], 4);
//       } else if (pts.length > 1) {
//         mapRef.current.fitBounds(pts);
//       }
//     }

//     return results;
//   }

//   // ② 리스트에서 선택 시 지도 이동 (파란 마커 + 포커싱 + 말풍선)
//   function onSelectPlace(p: Place) {
//     if (!p.lat || !p.lng || !mapRef.current) return;

//     const info = {
//       name: p.name,
//       category: p.category,
//       address: p.address,
//       thumbnailUrl: p.thumbnailUrl,
//     };

//     mapRef.current.setCenter({ lat: p.lat, lng: p.lng }, 4);

//     mapRef.current.addMarker(
//       { lat: p.lat, lng: p.lng },
//       info,
//       "search"
//     );

//     const html = buildInfoWindowHtml(info);
//     mapRef.current.openInfoWindow(
//       { lat: p.lat, lng: p.lng },
//       html
//     );
//   }

//   // ③ 위시리스트 → AI 후보로 올림
//   function handleAskAIFromWishlist(selected: Place[]) {
//     setAiCandidates(selected);

//     if (!panels.chatbot.open) {
//       toggle("chatbot");
//     }
//   }

//   // ④ SSE로 받은 일정 → 지도에 마커 "순차적으로" 표시 (🔴 AI 마커)
//   function handleScheduleFromAI(items: AIScheduleItem[]) {
//     const map = mapRef.current;
//     if (!map) return;

//     const valid = items
//       .filter(
//         (i) =>
//           typeof i.lat === "number" &&
//           typeof i.lng === "number" &&
//           !Number.isNaN(i.lat) &&
//           !Number.isNaN(i.lng)
//       )
//       .sort((a, b) => (a.visitOrder ?? 0) - (b.visitOrder ?? 0))
//       .map((i) => ({
//         lat: i.lat,
//         lng: i.lng,
//         info: {
//           name: `${i.visitOrder}. ${i.placeName}`,
//         },
//       }));

//     if (!valid.length) return;

//     // 이전 검색/AI 마커 제거
//     map.clearMarkers();

//     // 🔹 1) 전체 동선 기준으로 한 번 줌 아웃해서 "모든 마커가 보이는 상태" 만들기
//     const boundsPoints = valid.map((p) => ({ lat: p.lat, lng: p.lng }));
//     map.fitBounds(boundsPoints);

//     // 새 애니메이션 세션 id
//     const myId = ++animationIdRef.current;

//     // 🔹 2) 순차적으로 마커를 찍되, 계속 전체 bounds 맞춰주기
//     (async () => {
//       const visited: { lat: number; lng: number }[] = [];

//       for (const p of valid) {
//         if (!mapRef.current || animationIdRef.current !== myId) return;

//         visited.push({ lat: p.lat, lng: p.lng });

//         mapRef.current.addMarker(
//           { lat: p.lat, lng: p.lng },
//           p.info,
//           "ai" // 🔴 챗봇 일정 마커
//         );

//         mapRef.current.fitBounds(boundsPoints);
//         await sleep(700);
//       }
//     })();
//   }

//   return (
//     <main className="relative h-[calc(100vh)] w-full overflow-hidden">
//       <div className="absolute inset-0">
//         <MapCanvas
//           ref={mapRef}
//           center={{ lat: 37.4979, lng: 127.0276 }} // 강남역
//           level={5}
//         />
//       </div>

//       <LeftDock
//         tripId={tripId}
//         tripTitle={tripTitle}
//         travelDate={travelDate}
//         todayItems={todayItems}
//         onSearchPlaces={onSearchPlaces}
//         onSelectPlace={onSelectPlace}
//         onWishlistChange={setWishlistPlaces}
//         onAIRecommend={(q) => recommendPlacesAI(tripId, q, 3)}
//         onAskAIFromWishlist={handleAskAIFromWishlist}
//         onCreateTodayNote={handleCreateTodayNote}
//       />

//       <RightDock
//         tripId={tripId}
//         travelDate={travelDate}
//         candidates={aiCandidates}
//         todayItems={todayItems}
//         onTodayItemsChange={setTodayItems}
//         onScheduleFromAI={handleScheduleFromAI}
//         // 🔥 일정 확정 후 오늘 일정 다시 불러오라고 넘겨주는 콜백
//         onRefreshTodayItems={fetchTodaySchedules}
//       />
//     </main>
//   );
// }


"use client";

import { useRef, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import LeftDock from "./LeftDock";
import RightDock from "./RightDock";
import MapCanvas, { MapHandle } from "./MapCanvas";
import type { Place } from "@/app/trips/_types/place";
import { usePanelStore } from "../_stores/usePanelStore";
import { recommendPlacesAI } from "../_lib/aiRecommendApi";
import { buildInfoWindowHtml } from "../_lib/buildInfoWindowHtml";

type Props = {
  tripId: string;
  tripTitle: string;
  travelDate: string; // 🔁 date → travelDate (YYYY-MM-DD)
};

type AIScheduleItem = {
  visitOrder: number;
  wishlistId?: number;
  placeName: string;
  lat: number;
  lng: number;
  arrivalTime?: string;
  durationMinutes?: number;
  aiComment?: string;
};

// 🔹 백엔드 /api/trips/{tripId}/schedules 응답 타입
type ScheduleResponse = {
  scheduleId: number;
  travelDate: string;
  place: {
    placeId: string;
    kakaoPlaceId: string;
    name: string;
    category: string;
    address: string;
    lat: number;
    lng: number;
    imageUrl: string;
    phone: string;
  };
};

// 🔹 간단한 sleep 유틸 (마커 사이 간격용)
function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export default function MapShell({ tripId, tripTitle, travelDate }: Props) {
  const mapRef = useRef<MapHandle | null>(null);
  const { toggle, panels } = usePanelStore();
  const router = useRouter();

  const [aiCandidates, setAiCandidates] = useState<Place[]>([]);
  const [wishlistPlaces, setWishlistPlaces] = useState<Place[]>([]);
  const [todayItems, setTodayItems] = useState<Place[]>([]);

  // 🔥 AI 일정 애니메이션 세션 id (새 일정이 오면 이전 애니메이션 중단용)
  const animationIdRef = useRef(0);

  // ✅ 오늘의 일정(todayItems)을 "확정된 빨간 번호 마커"로 반영하는 헬퍼
  function drawConfirmedScheduleMarkers(items: Place[]) {
    const map = mapRef.current;
    if (!map) return;

    const valid = items
      .filter(
        (p) =>
          typeof p.lat === "number" &&
          typeof p.lng === "number" &&
          !Number.isNaN(p.lat) &&
          !Number.isNaN(p.lng)
      )
      .map((p, index) => ({
        lat: p.lat as number,
        lng: p.lng as number,
        info: {
          // 🔢 확정 일정도 1,2,3... 번호 라벨
          name: `${index + 1}. ${p.name}`,
          category: p.category,
          address: p.address,
          thumbnailUrl: p.thumbnailUrl,
        },
      }));

    // 확정된 일정이 없으면 검색/AI 마커만 지우고 끝
    if (!valid.length) {
      map.clearMarkers();
      return;
    }

    // 🔄 기존 검색/AI(빨강/파랑) 마커 제거 (위시는 그대로)
    map.clearMarkers();

    // 전체 동선 기준으로 카메라 맞추기
    const boundsPoints = valid.map(({ lat, lng }) => ({ lat, lng }));
    map.fitBounds(boundsPoints);

    // 순서대로 🔴 마커 찍기 (애니메이션 없이 한 번에)
    valid.forEach((p) => {
      map.addMarker(
        { lat: p.lat, lng: p.lng },
        p.info,
        "ai" // 🔴 AI/확정 일정 마커
      );
    });
  }

  // ✅ 오늘의 일정 불러오는 함수 (확정 후 재사용)
  async function fetchTodaySchedules() {
    try {
      const res = await fetch(`/api/trips/${tripId}/schedules`, {
        method: "GET",
        credentials: "include",
      });

      if (!res.ok) {
        console.error(
          "[MapShell] /api/trips/{tripId}/schedules 실패",
          res.status,
          await res.text()
        );
        return;
      }

      const data: ScheduleResponse[] = await res.json();
      console.log("[MapShell] schedules 응답 =", data);

      const todays: Place[] = data.map((s) => ({
        id: String(s.place.placeId),
        name: s.place.name,
        address: s.place.address,
        category: s.place.category,
        lat: s.place.lat,
        lng: s.place.lng,
        thumbnailUrl: s.place.imageUrl,
      }));

      console.log("[MapShell] todayItems length =", todays.length);
      setTodayItems(todays);
    } catch (e) {
      console.error("[MapShell] 오늘 일정 불러오기 중 에러", e);
    }
  }

  // ✅ 페이지 들어왔을 때 오늘의 일정 불러오기
  useEffect(() => {
    fetchTodaySchedules();
  }, [tripId]);

  // ✅ todayItems가 바뀔 때마다 확정된 빨간 번호 마커로 지도에 반영
  useEffect(() => {
    if (!mapRef.current) return;
    if (!todayItems || todayItems.length === 0) {
      // 오늘 일정이 없으면 검색/AI 마커만 지워두기
      mapRef.current.clearMarkers();
      return;
    }
    drawConfirmedScheduleMarkers(todayItems);
  }, [todayItems]);

  // ✅ 위시리스트 상태가 바뀔 때마다 초록 마커로 반영
  useEffect(() => {
    if (!mapRef.current) return;

    const points = wishlistPlaces
      .filter((p) => p.lat && p.lng)
      .map((p) => ({
        lat: p.lat as number,
        lng: p.lng as number,
        // ⭐ 말풍선에 들어갈 정보
        info: {
          name: p.name,
          category: p.category,
          address: p.address,
          thumbnailUrl: p.thumbnailUrl,
        },
      }));

    // 위시리스트가 없으면 그냥 다 지우기만
    if (!points.length) {
      mapRef.current.clearWishlistMarkers?.();
      return;
    }

    // 🔥 초록색 위시리스트 마커들 한 번에 세팅
    mapRef.current.setWishlistMarkers(points, false);
  }, [wishlistPlaces]);

  function waitKakaoServices(timeoutMs = 4000): Promise<boolean> {
    return new Promise((resolve) => {
      const start = Date.now();
      const tick = () => {
        const ok = !!(window as any)?.kakao?.maps?.services;
        if (ok) return resolve(true);
        if (Date.now() - start > timeoutMs) return resolve(false);
        requestAnimationFrame(tick);
      };
      tick();
    });
  }

  // function handleCreateTodayNote(items: Place[]) {
  //   // 1) 장소 리스트를 세션에 저장
  //   if (typeof window !== "undefined") {
  //     const payload = items.map((p) => ({
  //       id: p.id,
  //       name: p.name,
  //       address: p.address,
  //       category: p.category,
  //       lat: p.lat,
  //       lng: p.lng,
  //       thumbnailUrl: p.thumbnailUrl,
  //     }));

  //     const key = `triplog:tripnote:${tripId}:${travelDate}`;
  //     sessionStorage.setItem(key, JSON.stringify(payload));
  //     // 필요하면 사용 후 삭제도 가능 (작성 완료 시)
  //   }

  //   // 2) 트립노트 작성 페이지로 이동 (예: /trips/[tripId]/notes/new)
  //   router.push(`/trips/${tripId}/notes/new?travelDate=${travelDate}`);
  // }

  function handleCreateTodayNote(items: Place[]) {
    if (typeof window !== "undefined") {
      const payload = {
        travelDate,
        places: items.map((p) => ({
          id: p.id,
          name: p.name,
          address: p.address,
          category: p.category,
          lat: p.lat,
          lng: p.lng,
          thumbnailUrl: p.thumbnailUrl,
        })),
      };

      const key = `triplog:tripnote:${tripId}`;
      sessionStorage.setItem(key, JSON.stringify(payload));
    }

    router.push(`/trips/${tripId}/tripnotes/new`);
  }

  // ① 카카오 키워드 검색
  async function onSearchPlaces(q: string): Promise<Place[]> {
    const ready = await waitKakaoServices(5000);
    if (!ready) return [];

    const kakao = (window as any).kakao;
    if (!kakao?.maps?.services) return [];

    const ps = new kakao.maps.services.Places();

    const results: Place[] = await new Promise((resolve) => {
      ps.keywordSearch(
        q,
        (data: any[], status: string) => {
          if (status !== kakao.maps.services.Status.OK) {
            resolve([]);
            return;
          }
          const mapped = data.map((d) => ({
            id: d.id?.toString() ?? `${d.place_name}-${d.x}-${d.y}`,
            name: d.place_name,
            address: d.road_address_name || d.address_name,
            category: d.category_name?.split(" > ")[0],
            lat: parseFloat(d.y),
            lng: parseFloat(d.x),
          })) as Place[];
          resolve(mapped);
        }
      );
    });

    // 지도에 (파란) 검색 마커 반영
    if (results.length > 0 && mapRef.current) {
      const ptsWithInfo = results
        .filter((p) => p.lat && p.lng)
        .map((p) => ({
          lat: p.lat as number,
          lng: p.lng as number,
          info: {
            name: p.name,
            category: p.category,
            address: p.address,
            thumbnailUrl: p.thumbnailUrl,
          },
        }));

      mapRef.current.clearMarkers();
      mapRef.current.setMarkers(ptsWithInfo, false);

      const pts = ptsWithInfo.map(({ lat, lng }) => ({ lat, lng }));

      if (pts.length === 1) {
        mapRef.current.setCenter(pts[0], 4);
      } else if (pts.length > 1) {
        mapRef.current.fitBounds(pts);
      }
    }

    return results;
  }

  // ② 리스트에서 선택 시 지도 이동 (파란 마커 + 포커싱 + 말풍선)
  function onSelectPlace(p: Place) {
    if (!p.lat || !p.lng || !mapRef.current) return;

    const info = {
      name: p.name,
      category: p.category,
      address: p.address,
      thumbnailUrl: p.thumbnailUrl,
    };

    // 1) 해당 장소로 포커싱 + 줌
    mapRef.current.setCenter({ lat: p.lat, lng: p.lng }, 4);

    // 2) 마커 찍기
    mapRef.current.addMarker(
      { lat: p.lat, lng: p.lng },
      info,
      "search" // 🔵 검색 마커
    );

    // 3) 말풍선 HTML 만들어서 바로 오픈
    const html = buildInfoWindowHtml(info);
    mapRef.current.openInfoWindow({ lat: p.lat, lng: p.lng }, html);
  }

  // ③ 위시리스트 → AI 후보로 올림
  function handleAskAIFromWishlist(selected: Place[]) {
    setAiCandidates(selected);

    if (!panels.chatbot.open) {
      toggle("chatbot");
    }
  }

  // ④ SSE로 받은 일정 → 지도에 마커 "순차적으로" 표시 (🔴 AI 마커, 미리보기 용)
  function handleScheduleFromAI(items: AIScheduleItem[]) {
    const map = mapRef.current;
    if (!map) return;

    const valid = items
      .filter(
        (i) =>
          typeof i.lat === "number" &&
          typeof i.lng === "number" &&
          !Number.isNaN(i.lat) &&
          !Number.isNaN(i.lng)
      )
      .sort((a, b) => (a.visitOrder ?? 0) - (b.visitOrder ?? 0))
      .map((i) => ({
        lat: i.lat,
        lng: i.lng,
        info: {
          name: `${i.visitOrder}. ${i.placeName}`,
        },
      }));

    if (!valid.length) return;

    // 이전 검색/AI 마커 제거
    map.clearMarkers();

    // 🔹 1) 전체 동선 기준으로 한 번 줌 아웃해서 "모든 마커가 보이는 상태" 만들기
    const boundsPoints = valid.map((p) => ({ lat: p.lat, lng: p.lng }));
    map.fitBounds(boundsPoints);

    // 새 애니메이션 세션 id
    const myId = ++animationIdRef.current;

    // 🔹 2) 순차적으로 마커를 찍되, 찍을 때마다 다시 전체 bounds 맞춰주기
    (async () => {
      const visited: { lat: number; lng: number }[] = [];

      for (const p of valid) {
        if (!mapRef.current || animationIdRef.current !== myId) return;

        visited.push({ lat: p.lat, lng: p.lng });

        mapRef.current.addMarker(
          { lat: p.lat, lng: p.lng },
          p.info,
          "ai" // 🔴 챗봇 일정 마커
        );

        // 전체 경로가 항상 화면에 보이도록
        mapRef.current.fitBounds(boundsPoints);

        await sleep(700);
      }
    })();
  }

  return (
    <main className="relative h-[calc(100vh)] w-full overflow-hidden">
      <div className="absolute inset-0">
        <MapCanvas
          ref={mapRef}
          center={{ lat: 37.4979, lng: 127.0276 }} // 강남역
          level={5}
        />
      </div>

      <LeftDock
        tripId={tripId}
        tripTitle={tripTitle}
        travelDate={travelDate}
        todayItems={todayItems}
        onSearchPlaces={onSearchPlaces}
        onSelectPlace={onSelectPlace}
        onWishlistChange={setWishlistPlaces}
        onAIRecommend={(q) => recommendPlacesAI(tripId, q, 3)}
        onAskAIFromWishlist={handleAskAIFromWishlist}
        onCreateTodayNote={handleCreateTodayNote}
      />

      <RightDock
        tripId={tripId}
        travelDate={travelDate}
        candidates={aiCandidates}
        todayItems={todayItems}
        onTodayItemsChange={setTodayItems}
        onScheduleFromAI={handleScheduleFromAI}
        onSchedulesApplied={fetchTodaySchedules} // 🔥 일정 확정 후 오늘 일정 다시 불러오기
      />
    </main>
  );
}
