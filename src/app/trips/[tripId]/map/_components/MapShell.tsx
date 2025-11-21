// "use client";

// import { useRef, useState } from "react";
// import LeftDock from "./LeftDock";
// import RightDock from "./RightDock";
// import MapCanvas, { MapHandle } from "./MapCanvas";
// import type { Place } from "@/app/trips/_types/place";
// import { usePanelStore } from "../_stores/usePanelStore";
// import { recommendPlacesAI } from "../_lib/aiRecommendApi";


// type Props = {
//   tripId: string;
//   tripTitle: string;
//   date: string; // ✅ 당일 일정
// };


// export default function MapShell({ tripId, tripTitle, date }: Props) { // ✅ 반드시 default export
//       const mapRef = useRef<MapHandle | null>(null);
//       const { toggle, panels } = usePanelStore();
//       const [aiOpen, setAiOpen] = useState(false);
//   const [aiCandidates, setAiCandidates] = useState<Place[]>([]);
//   const [wishlistPlaces, setWishlistPlaces] = useState<Place[]>([]);


//       function waitKakaoServices(timeoutMs = 4000): Promise<boolean> {
//   return new Promise((resolve) => {
//     const start = Date.now();
//     const tick = () => {
//       const ok = !!(window as any)?.kakao?.maps?.services;
//       if (ok) return resolve(true);
//       if (Date.now() - start > timeoutMs) return resolve(false);
//       requestAnimationFrame(tick);
//     };
//     tick();
//   });
// }


//   // ① 카카오 키워드 검색 구현
//   async function onSearchPlaces(q: string): Promise<Place[]> {
//      const ready = await waitKakaoServices(5000);
//   console.log("[KAKAO] services ready?", ready);
//   if (!ready) return [];

//     const kakao = (window as any).kakao;
//     if (!kakao?.maps?.services) return [];

//     const ps = new kakao.maps.services.Places();

//     const results: Place[] = await new Promise((resolve) => {
//         // 옵션: 지도 중심 기준으로 검색하고 싶으면 location/useMapCenter 사용
//       const opts: any = {};
//       // if (mapRef.current) {
//       //   const center = (mapRef.current as any)._getCenter?.(); // 필요 시 MapCanvas에 노출
//       //   if (center) {
//       //     opts.location = new kakao.maps.LatLng(center.lat, center.lng);
//       //     opts.useMapCenter = true;
//       //   }
//       // }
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
//             // Kakao는 x=lng, y=lat
//             lat: parseFloat(d.y),
//             lng: parseFloat(d.x),
//           })) as Place[];
//           resolve(mapped);
//         },
//         {
//           // 옵션(필요시): location, radius, size 등
//           // useMapCenter: true 로 두면 지도 중심 기준 검색
//           // useMapCenter: true,
//         }
//       );
//     });

//     // ② 지도에 마커/뷰 반영
//     if (results.length > 0 && mapRef.current) {
//       mapRef.current.clearMarkers();
//       results.forEach((p) => p.lat && p.lng && mapRef.current!.addMarker({ lat: p.lat, lng: p.lng }));
//       const pts = results.filter((p) => p.lat && p.lng) as Required<Pick<Place, "lat" | "lng">>[];
//       if (pts.length === 1) {
//         mapRef.current.setCenter({ lat: pts[0].lat, lng: pts[0].lng }, 4);
//       } else {
//         mapRef.current.fitBounds(pts as any);
//       }
//     }

//     return results;
//   }

//   // ③ 리스트에서 “추가” 클릭 시 지도 이동/마커 추가 (선택 동작)
//   function onSelectPlace(p: Place) {
//     if (!p.lat || !p.lng || !mapRef.current) return;
//     mapRef.current.setCenter({ lat: p.lat, lng: p.lng }, 4);
//     mapRef.current.addMarker({ lat: p.lat, lng: p.lng });
//   }

//   function handleAskAIFromWishlist(selected: Place[]) {
//     setAiCandidates(selected);

//     // 오른쪽 챗봇 패널 열기 (이미 열려 있으면 그대로)
//     if (!panels.chatbot.open) {
//       toggle("chatbot");
//     }
//   }

//   return (
//     <main className="relative h-[calc(100vh)] w-full overflow-hidden">
//        <div className="absolute inset-0">
//         <MapCanvas
//           ref={mapRef}
//           center={{ lat: 37.4979, lng: 127.0276 }} // 강남역 근처
          
//           level={5}
//         />
//       </div>

//         <LeftDock
//             tripId={tripId}
//             tripTitle={tripTitle}
//             date={date}
//             onSearchPlaces={onSearchPlaces}   // ★ 검색 → 마커세팅+fit
//             onSelectPlace={onSelectPlace}     // ★ 개별 선택 → 이동+마커
//             onWishlistChange={setWishlistPlaces} 
//             onAIRecommend={(q) => recommendPlacesAI(tripId, q, 3)}
//             onAskAIFromWishlist={handleAskAIFromWishlist}
//         />
//         <RightDock 
//           tripId={tripId}
//           candidates={aiCandidates}
//         />
//     </main>
//   );
// }


"use client";

import { useRef, useState } from "react";
import LeftDock from "./LeftDock";
import RightDock from "./RightDock";
import MapCanvas, { MapHandle } from "./MapCanvas";
import type { Place } from "@/app/trips/_types/place";
import { usePanelStore } from "../_stores/usePanelStore";
import { recommendPlacesAI } from "../_lib/aiRecommendApi";

type Props = {
  tripId: string;
  tripTitle: string;
  date: string; // 당일 일정 (YYYY-MM-DD)
};

export default function MapShell({ tripId, tripTitle, date }: Props) {
  const mapRef = useRef<MapHandle | null>(null);
  const { toggle, panels } = usePanelStore();

  const [aiCandidates, setAiCandidates] = useState<Place[]>([]);
  const [wishlistPlaces, setWishlistPlaces] = useState<Place[]>([]);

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

  // ① 카카오 키워드 검색
  async function onSearchPlaces(q: string): Promise<Place[]> {
    const ready = await waitKakaoServices(5000);
    console.log("[KAKAO] services ready?", ready);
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
            // Kakao: x = lng, y = lat
            lat: parseFloat(d.y),
            lng: parseFloat(d.x),
          })) as Place[];
          resolve(mapped);
        },
        {
          // 필요하면 location, radius 등 옵션 넣기
        }
      );
    });

    // 지도에 마커 반영
    if (results.length > 0 && mapRef.current) {
      mapRef.current.clearMarkers();
      results.forEach(
        (p) =>
          p.lat &&
          p.lng &&
          mapRef.current!.addMarker({ lat: p.lat, lng: p.lng })
      );
      const pts = results.filter(
        (p) => p.lat && p.lng
      ) as Required<Pick<Place, "lat" | "lng">>[];

      if (pts.length === 1) {
        mapRef.current.setCenter(
          { lat: pts[0].lat, lng: pts[0].lng },
          4
        );
      } else {
        mapRef.current.fitBounds(pts as any);
      }
    }

    return results;
  }

  // ② 리스트에서 장소 선택 시 지도 이동
  function onSelectPlace(p: Place) {
    if (!p.lat || !p.lng || !mapRef.current) return;
    mapRef.current.setCenter({ lat: p.lat, lng: p.lng }, 4);
    mapRef.current.addMarker({ lat: p.lat, lng: p.lng });
  }

  // ③ 위시리스트 → AI 후보로 올리기
  function handleAskAIFromWishlist(selected: Place[]) {
    // 선택된 장소들을 AI 후보로 저장
    setAiCandidates(selected);

    // 오른쪽 챗봇 패널 열기
    if (!panels.chatbot.open) {
      toggle("chatbot");
    }
  }

  return (
    <main className="relative h-[calc(100vh)] w-full overflow-hidden">
      <div className="absolute inset-0">
        <MapCanvas
          ref={mapRef}
          center={{ lat: 37.4979, lng: 127.0276 }} // 강남역 근처
          level={5}
        />
      </div>

      <LeftDock
        tripId={tripId}
        tripTitle={tripTitle}
        date={date}
        onSearchPlaces={onSearchPlaces}        // 검색 → 마커 세팅 + fit
        onSelectPlace={onSelectPlace}          // 개별 선택 → 이동 + 마커
        onWishlistChange={setWishlistPlaces}
        onAIRecommend={(q) => recommendPlacesAI(tripId, q, 3)}
        onAskAIFromWishlist={handleAskAIFromWishlist} // ★ 여기서 AI로 후보 올림
        // todayItems는 지금 안 쓰니까 생략 (optional)
      />

      <RightDock
        tripId={tripId}
        candidates={aiCandidates}
      />
    </main>
  );
}
