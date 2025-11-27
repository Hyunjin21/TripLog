// "use client";

// import {
//   useEffect,
//   useRef,
//   useImperativeHandle,
//   forwardRef,
// } from "react";
// import { useKakaoMapLoader } from "../_lib/useKakaoMapLoader";
// import { attachInfoWindowToMarker } from "../_lib/attachInfoWindowToMarker";
// import type { MarkerInfo } from "../_lib/buildInfoWindowHtml";



// type LatLng = { lat: number; lng: number };

// // 외부에서 쓰기 쉽게 재수출
// export type { MarkerInfo };

// export type MapHandle = {
//   // 기본 컨트롤
//   setCenter: (p: LatLng, level?: number) => void;
//   getCenter: () => LatLng | null;
//   getLevel: () => number | null;

//   // 🔵 검색 / 🔴 AI(챗봇) 마커
//   clearMarkers: () => void;
//   addMarker: (
//     p: LatLng,
//     info?: MarkerInfo,
//     kind?: "search" | "ai"
//   ) => void;
//   setMarkers: (
//     points: (LatLng & { info?: MarkerInfo })[],
//     fit?: boolean
//   ) => void;

//   // 🟢 위시리스트 마커
//   clearWishlistMarkers: () => void;
//   addWishlistMarker: (p: LatLng, info?: MarkerInfo) => void;
//   setWishlistMarkers: (
//     points: (LatLng & { info?: MarkerInfo })[],
//     fit?: boolean
//   ) => void;

//   // 공통
//   fitBounds: (points: LatLng[]) => void;
//   openInfoWindow: (p: LatLng, html: string) => void;

//   fitBoundsWithPadding: (
//     points: LatLng[],
//     padding: { top?: number; right?: number; bottom?: number; left?: number }
//   ) => void;
// };

// type Props = {
//   center?: LatLng;
//   level?: number;
//   className?: string;
//   onMapReady?: (map: any) => void;
//   /** 마커를 많이 찍을 때 true면 성능 ↑ (선택) */
//   useClusterer?: boolean;
// };

// // 🔵 검색 마커 이미지
// const SEARCH_MARKER_IMG_SRC = "/icons/blue.png";
// // 🟢 위시리스트 마커 이미지
// const WISHLIST_MARKER_IMG_SRC = "/icons/green.png";
// // 🔴 AI(챗봇) 마커 이미지
// const CHATBOT_MARKER_IMG_SRC = "/icons/red.png";

// const MapCanvas = forwardRef<MapHandle, Props>(function MapCanvas(
//   {
//     center = { lat: 37.5665, lng: 126.978 },
//     level = 5,
//     className = "",
//     onMapReady,
//     useClusterer = false,
//   },
//   ref
// ) {
//   const containerRef = useRef<HTMLDivElement | null>(null);
//   const mapRef = useRef<any>(null);

//   // 🔵 검색/AI 마커
//   const markersRef = useRef<any[]>([]);

//   // 🟢 위시리스트 마커
//   const wishlistMarkersRef = useRef<any[]>([]);

//   const overlayRef = useRef<any | null>(null);   
//   const clustererRef = useRef<any | null>(null);

//   // ✅ Kakao SDK 로딩 상태 (훅)
//   const loaded = useKakaoMapLoader();

//   // 지도 초기화
//   useEffect(() => {
//     if (!loaded || !containerRef.current) return;
//     const kakao = (window as any).kakao;

//     const map = new kakao.maps.Map(containerRef.current, {
//       center: new kakao.maps.LatLng(center.lat, center.lng),
//       level,
//     });
//     map.addControl(
//       new kakao.maps.ZoomControl(),
//       kakao.maps.ControlPosition.RIGHT
//     );
//     mapRef.current = map;

//    overlayRef.current = new kakao.maps.CustomOverlay({
//       yAnchor: 1.45,  // 🔥 더 아래로 기준점을 내려서 꼬리가 마커 딱 위에 붙는다
//       xAnchor: 0.5,  // 🔥 중앙 정렬 (왼쪽으로 치우치지 않게)
//       zIndex: 3,
//     });
//     // 클러스터러(선택)
//     if (useClusterer) {
//       clustererRef.current = new kakao.maps.MarkerClusterer({
//         map,
//         averageCenter: true,
//         minLevel: 6,
//       });
//     }

//     onMapReady?.(map);

//     const ro = new ResizeObserver(() => map.relayout());
//     ro.observe(containerRef.current);

//     return () => {
//       ro.disconnect();

//       // 🔵 검색/AI 마커 정리
//       if (clustererRef.current) {
//         clustererRef.current.clear();
//         clustererRef.current = null;
//       }
//       markersRef.current.forEach((m) => m.setMap(null));
//       markersRef.current = [];

//       // 🟢 위시리스트 마커 정리
//       wishlistMarkersRef.current.forEach((m) => m.setMap(null));
//       wishlistMarkersRef.current = [];

//       if (overlayRef.current) {
//   overlayRef.current.setMap(null);
//   overlayRef.current = null;
// }
// mapRef.current = null;
//     };
//   }, [loaded, center.lat, center.lng, level, onMapReady, useClusterer]);

//   // 외부 제어 핸들
//   useImperativeHandle(ref, () => {
//     return {
//       // 기본 컨트롤
//       setCenter(p, lvl) {
//         const kakao = (window as any).kakao;
//         if (!mapRef.current || !kakao) return;
//         if (typeof lvl === "number") mapRef.current.setLevel(lvl);
//         mapRef.current.setCenter(new kakao.maps.LatLng(p.lat, p.lng));
//       },
//       getCenter() {
//         if (!mapRef.current) return null;
//         const c = mapRef.current.getCenter();
//         return { lat: c.getLat(), lng: c.getLng() };
//       },
//       getLevel() {
//         if (!mapRef.current) return null;
//         return mapRef.current.getLevel();
//       },

//       // 🔵 검색 / 🔴 AI(챗봇) 마커
//       clearMarkers() {
//         if (clustererRef.current) {
//           clustererRef.current.clear();
//         }
//         markersRef.current.forEach((m) => m.setMap(null));
//         markersRef.current = [];
//       },
//       addMarker(p, info, kind = "search") {
//         const kakao = (window as any).kakao;
//         if (!mapRef.current || !kakao) return;

//         const src =
//           kind === "ai" ? CHATBOT_MARKER_IMG_SRC : SEARCH_MARKER_IMG_SRC;
//         const zIndex = kind === "ai" ? 3 : 1;

//         const image = new kakao.maps.MarkerImage(
//           src,
//           new kakao.maps.Size(32, 34)
//         );

//         const marker = new kakao.maps.Marker({
//           map: useClusterer ? null : mapRef.current,
//           position: new kakao.maps.LatLng(p.lat, p.lng),
//           image,
//           zIndex,
//         });

//         // 인포윈도우 유틸 사용
//         attachInfoWindowToMarker(kakao, marker, overlayRef, mapRef, info);

//         markersRef.current.push(marker);
//         if (useClusterer && clustererRef.current) {
//           clustererRef.current.addMarker(marker);
//         }
//       },
//       setMarkers(points, fit = true) {
//         const kakao = (window as any).kakao;
//         if (!mapRef.current || !kakao) return;

//         // 기존 검색/AI 마커들 제거
//         if (clustererRef.current) clustererRef.current.clear();
//         markersRef.current.forEach((m) => m.setMap(null));
//         markersRef.current = [];

//         const image = new kakao.maps.MarkerImage(
//           SEARCH_MARKER_IMG_SRC,
//           new kakao.maps.Size(32, 34)
//         );

//         const list: any[] = [];
//         points.forEach((p) => {
//           const marker = new kakao.maps.Marker({
//             map: useClusterer ? null : mapRef.current,
//             position: new kakao.maps.LatLng(p.lat, p.lng),
//             image,
//             zIndex: 1,
//           });

//           attachInfoWindowToMarker(kakao, marker, overlayRef, mapRef, p.info);

//           list.push(marker);
//         });
//         markersRef.current = list;

//         if (useClusterer && clustererRef.current) {
//           clustererRef.current.addMarkers(list);
//         }

//         if (fit && points.length > 0) {
//           const bounds = new kakao.maps.LatLngBounds();
//           points.forEach((p) =>
//             bounds.extend(new kakao.maps.LatLng(p.lat, p.lng))
//           );
//           mapRef.current.setBounds(bounds);
//         }
//       },

//       // 🟢 위시리스트 마커
//       clearWishlistMarkers() {
//         wishlistMarkersRef.current.forEach((m) => m.setMap(null));
//         wishlistMarkersRef.current = [];
//       },
//       addWishlistMarker(p, info) {
//         const kakao = (window as any).kakao;
//         if (!mapRef.current || !kakao) return;

//         const image = new kakao.maps.MarkerImage(
//           WISHLIST_MARKER_IMG_SRC,
//           new kakao.maps.Size(32, 34)
//         );

//         const marker = new kakao.maps.Marker({
//           map: mapRef.current,
//           position: new kakao.maps.LatLng(p.lat, p.lng),
//           image,
//           zIndex: 2, // 🟢 위시 마커는 항상 위
//         });

//         attachInfoWindowToMarker(kakao, marker, overlayRef, mapRef, info);

//         wishlistMarkersRef.current.push(marker);
//       },
//       setWishlistMarkers(points, fit = true) {
//         const kakao = (window as any).kakao;
//         if (!mapRef.current || !kakao) return;

//         // 기존 위시 마커 제거
//         wishlistMarkersRef.current.forEach((m) => m.setMap(null));
//         wishlistMarkersRef.current = [];

//         const image = new kakao.maps.MarkerImage(
//           WISHLIST_MARKER_IMG_SRC,
//           new kakao.maps.Size(32, 34)
//         );

//         points.forEach((p) => {
//           const marker = new kakao.maps.Marker({
//             map: mapRef.current,
//             position: new kakao.maps.LatLng(p.lat, p.lng),
//             image,
//             zIndex: 2,
//           });

//           attachInfoWindowToMarker(kakao, marker, overlayRef, mapRef, p.info);

//           wishlistMarkersRef.current.push(marker);
//         });

//         if (fit && points.length > 0) {
//           const bounds = new kakao.maps.LatLngBounds();
//           points.forEach((p) =>
//             bounds.extend(new kakao.maps.LatLng(p.lat, p.lng))
//           );
//           mapRef.current.setBounds(bounds);
//         }
//       },

//       // 공통
//       fitBounds(points) {
//         const kakao = (window as any).kakao;
//         if (!mapRef.current || !kakao || points.length === 0) return;
//         const bounds = new kakao.maps.LatLngBounds();
//         points.forEach((p) =>
//           bounds.extend(new kakao.maps.LatLng(p.lat, p.lng))
//         );
//         mapRef.current.setBounds(bounds);
//       },
//       // openInfoWindow(p, html) {
//       //   const kakao = (window as any).kakao;
//       //   if (!mapRef.current || !overlayRef.current || !kakao) return;
//       //   overlayRef.current.setContent(html);
//       //   overlayRef.current.setPosition(
//       //     new kakao.maps.LatLng(p.lat, p.lng)
//       //   );
//       //   overlayRef.current.open(mapRef.current);
//       // },

//       openInfoWindow(p, html) {
//   const kakao = (window as any).kakao;
//   if (!mapRef.current || !overlayRef.current || !kakao) return;

//   const pos = new kakao.maps.LatLng(p.lat, p.lng);

//   // 🔥 기존 오버레이 닫기
//   overlayRef.current.setMap(null);

//   // 🔥 새 컨텐츠/위치 설정
//   overlayRef.current.setContent(html);
//   overlayRef.current.setPosition(pos);

//   // 🔥 여기! open() 대신 setMap(map) 이 정답
//   overlayRef.current.setMap(mapRef.current);
// },


//       fitBoundsWithPadding(points, padding) {
//         const kakao = (window as any).kakao;
//         if (!mapRef.current || !kakao || points.length === 0) return;

//         const bounds = new kakao.maps.LatLngBounds();
//         points.forEach((p) =>
//           bounds.extend(new kakao.maps.LatLng(p.lat, p.lng))
//         );

//         const { top = 0, right = 0, bottom = 0, left = 0 } = padding ?? {};

//         // kakao.maps.Map.setBounds(bounds, top, right, bottom, left)
//         (mapRef.current as any).setBounds(bounds, top, right, bottom, left);
//       },
//     };
//   });

//   return (
//     <div
//       ref={containerRef}
//       className={`w-full h-full bg-gray-100 ${className}`}
//       aria-label="Kakao Map"
//     />
//   );
// });

// export default MapCanvas;


"use client";

import {
  useEffect,
  useRef,
  useImperativeHandle,
  forwardRef,
} from "react";
import { useKakaoMapLoader } from "../_lib/useKakaoMapLoader";
import { attachInfoWindowToMarker } from "../_lib/attachInfoWindowToMarker";
import type { MarkerInfo } from "../_lib/buildInfoWindowHtml";

type LatLng = { lat: number; lng: number };

// 외부에서 쓰기 쉽게 재수출
export type { MarkerInfo };

export type MapHandle = {
  // 기본 컨트롤
  setCenter: (p: LatLng, level?: number) => void;
  getCenter: () => LatLng | null;
  getLevel: () => number | null;

  // 🔵 검색 / 🔴 AI(챗봇) 마커
  clearMarkers: () => void;
  addMarker: (
    p: LatLng,
    info?: MarkerInfo,
    kind?: "search" | "ai"
  ) => void;
  setMarkers: (
    points: (LatLng & { info?: MarkerInfo })[],
    fit?: boolean
  ) => void;

  // 🟢 위시리스트 마커
  clearWishlistMarkers: () => void;
  addWishlistMarker: (p: LatLng, info?: MarkerInfo) => void;
  setWishlistMarkers: (
    points: (LatLng & { info?: MarkerInfo })[],
    fit?: boolean
  ) => void;

  // 공통
  fitBounds: (points: LatLng[]) => void;
  openInfoWindow: (p: LatLng, html: string) => void;

  fitBoundsWithPadding: (
    points: LatLng[],
    padding: { top?: number; right?: number; bottom?: number; left?: number }
  ) => void;
};

type Props = {
  center?: LatLng;
  level?: number;
  className?: string;
  onMapReady?: (map: any) => void;
  /** 마커를 많이 찍을 때 true면 성능 ↑ (선택) */
  useClusterer?: boolean;
};

// 🔵 검색 마커 이미지
const SEARCH_MARKER_IMG_SRC = "/icons/blue.png";
// 🟢 위시리스트 마커 이미지
const WISHLIST_MARKER_IMG_SRC = "/icons/green.png";
// 🔴 AI(챗봇) 마커 이미지
const CHATBOT_MARKER_IMG_SRC = "/icons/red.png";

const MapCanvas = forwardRef<MapHandle, Props>(function MapCanvas(
  {
    center = { lat: 37.5665, lng: 126.978 },
    level = 5,
    className = "",
    onMapReady,
    useClusterer = false,
  },
  ref
) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<any>(null);

  // 🔵 검색/AI 마커
  const markersRef = useRef<any[]>([]);

  // 🟢 위시리스트 마커
  const wishlistMarkersRef = useRef<any[]>([]);

  // 🔴 AI 마커 위에 올릴 숫자 오버레이
  const aiNumberOverlaysRef = useRef<any[]>([]);

  const overlayRef = useRef<any | null>(null);
  const clustererRef = useRef<any | null>(null);

  // ✅ Kakao SDK 로딩 상태 (훅)
  const loaded = useKakaoMapLoader();

  // 지도 초기화
  useEffect(() => {
    if (!loaded || !containerRef.current) return;
    const kakao = (window as any).kakao;

    const map = new kakao.maps.Map(containerRef.current, {
      center: new kakao.maps.LatLng(center.lat, center.lng),
      level,
    });
    map.addControl(
      new kakao.maps.ZoomControl(),
      kakao.maps.ControlPosition.RIGHT
    );
    mapRef.current = map;

    overlayRef.current = new kakao.maps.CustomOverlay({
      yAnchor: 1.45, // 꼬리 위치
      xAnchor: 0.5,  // 중앙 정렬
      zIndex: 3,
    });

    // 클러스터러(선택)
    if (useClusterer) {
      clustererRef.current = new kakao.maps.MarkerClusterer({
        map,
        averageCenter: true,
        minLevel: 6,
      });
    }

    onMapReady?.(map);

    const ro = new ResizeObserver(() => map.relayout());
    ro.observe(containerRef.current);

    return () => {
      ro.disconnect();

      // 🔵 검색/AI 마커 정리
      if (clustererRef.current) {
        clustererRef.current.clear();
        clustererRef.current = null;
      }
      markersRef.current.forEach((m) => m.setMap(null));
      markersRef.current = [];

      // 🟢 위시리스트 마커 정리
      wishlistMarkersRef.current.forEach((m) => m.setMap(null));
      wishlistMarkersRef.current = [];

      // 🔴 AI 숫자 오버레이 정리
      aiNumberOverlaysRef.current.forEach((o) => o.setMap(null));
      aiNumberOverlaysRef.current = [];

      if (overlayRef.current) {
        overlayRef.current.setMap(null);
        overlayRef.current = null;
      }
      mapRef.current = null;
    };
  }, [loaded, center.lat, center.lng, level, onMapReady, useClusterer]);

  // 외부 제어 핸들
  useImperativeHandle(ref, () => {
    return {
      // 기본 컨트롤
      setCenter(p, lvl) {
        const kakao = (window as any).kakao;
        if (!mapRef.current || !kakao) return;
        if (typeof lvl === "number") mapRef.current.setLevel(lvl);
        mapRef.current.setCenter(new kakao.maps.LatLng(p.lat, p.lng));
      },
      getCenter() {
        if (!mapRef.current) return null;
        const c = mapRef.current.getCenter();
        return { lat: c.getLat(), lng: c.getLng() };
      },
      getLevel() {
        if (!mapRef.current) return null;
        return mapRef.current.getLevel();
      },

      // 🔵 검색 / 🔴 AI(챗봇) 마커
      clearMarkers() {
        if (clustererRef.current) {
          clustererRef.current.clear();
        }
        markersRef.current.forEach((m) => m.setMap(null));
        markersRef.current = [];

        // 🔴 AI 숫자 오버레이 같이 정리
        aiNumberOverlaysRef.current.forEach((o) => o.setMap(null));
        aiNumberOverlaysRef.current = [];
      },

      addMarker(p, info, kind = "search") {
        const kakao = (window as any).kakao;
        if (!mapRef.current || !kakao) return;

        const src =
          kind === "ai" ? CHATBOT_MARKER_IMG_SRC : SEARCH_MARKER_IMG_SRC;
        const zIndex = kind === "ai" ? 3 : 1;

        const image = new kakao.maps.MarkerImage(
          src,
          new kakao.maps.Size(32, 34)
        );

        const marker = new kakao.maps.Marker({
          map: useClusterer ? null : mapRef.current,
          position: new kakao.maps.LatLng(p.lat, p.lng),
          image,
          zIndex,
        });

        // 인포윈도우 유틸 사용
        attachInfoWindowToMarker(kakao, marker, overlayRef, mapRef, info);

        markersRef.current.push(marker);
        if (useClusterer && clustererRef.current) {
          clustererRef.current.addMarker(marker);
        }

        // 🔴 AI 마커일 때만 숫자 배지 오버레이 생성
        if (kind === "ai") {
          // info.order가 있으면 그 숫자 사용, 없으면 1부터 순서대로
          let number: number | null = null;

          if (info && typeof (info as any).order === "number") {
            number = (info as any).order;
          } else {
            number = markersRef.current.length; // push 이후라 1부터 시작
          }

          const numberHtml = `
            <div style="
              background:#FF4D4F;
              color:white;
              width:22px;
              height:22px;
              border-radius:9999px;
              display:flex;
              align-items:center;
              justify-content:center;
              font-size:12px;
              font-weight:600;
              border:2px solid white;
              box-shadow:0 2px 6px rgba(0,0,0,0.3);
            ">
              ${number}
            </div>
          `;

          const numberOverlay = new kakao.maps.CustomOverlay({
            content: numberHtml,
            position: new kakao.maps.LatLng(p.lat, p.lng),
            yAnchor: 1.5, // 마커 바로 위
            xAnchor: 0.5,
            zIndex: 5,
          });

          numberOverlay.setMap(mapRef.current);
          aiNumberOverlaysRef.current.push(numberOverlay);
        }
      },

      setMarkers(points, fit = true) {
        const kakao = (window as any).kakao;
        if (!mapRef.current || !kakao) return;

        // 기존 검색/AI 마커들 제거
        if (clustererRef.current) clustererRef.current.clear();
        markersRef.current.forEach((m) => m.setMap(null));
        markersRef.current = [];

        // 기존 AI 숫자 오버레이 제거
        aiNumberOverlaysRef.current.forEach((o) => o.setMap(null));
        aiNumberOverlaysRef.current = [];

        const image = new kakao.maps.MarkerImage(
          SEARCH_MARKER_IMG_SRC,
          new kakao.maps.Size(32, 34)
        );

        const list: any[] = [];
        points.forEach((p) => {
          const marker = new kakao.maps.Marker({
            map: useClusterer ? null : mapRef.current,
            position: new kakao.maps.LatLng(p.lat, p.lng),
            image,
            zIndex: 1,
          });

          attachInfoWindowToMarker(kakao, marker, overlayRef, mapRef, p.info);

          list.push(marker);
        });
        markersRef.current = list;

        if (useClusterer && clustererRef.current) {
          clustererRef.current.addMarkers(list);
        }

        if (fit && points.length > 0) {
          const bounds = new kakao.maps.LatLngBounds();
          points.forEach((p) =>
            bounds.extend(new kakao.maps.LatLng(p.lat, p.lng))
          );
          mapRef.current.setBounds(bounds);
        }
      },

      // 🟢 위시리스트 마커
      clearWishlistMarkers() {
        wishlistMarkersRef.current.forEach((m) => m.setMap(null));
        wishlistMarkersRef.current = [];
      },

      addWishlistMarker(p, info) {
        const kakao = (window as any).kakao;
        if (!mapRef.current || !kakao) return;

        const image = new kakao.maps.MarkerImage(
          WISHLIST_MARKER_IMG_SRC,
          new kakao.maps.Size(32, 34)
        );

        const marker = new kakao.maps.Marker({
          map: mapRef.current,
          position: new kakao.maps.LatLng(p.lat, p.lng),
          image,
          zIndex: 2, // 🟢 위시 마커는 항상 위
        });

        attachInfoWindowToMarker(kakao, marker, overlayRef, mapRef, info);

        wishlistMarkersRef.current.push(marker);
      },

      setWishlistMarkers(points, fit = true) {
        const kakao = (window as any).kakao;
        if (!mapRef.current || !kakao) return;

        // 기존 위시 마커 제거
        wishlistMarkersRef.current.forEach((m) => m.setMap(null));
        wishlistMarkersRef.current = [];

        const image = new kakao.maps.MarkerImage(
          WISHLIST_MARKER_IMG_SRC,
          new kakao.maps.Size(32, 34)
        );

        points.forEach((p) => {
          const marker = new kakao.maps.Marker({
            map: mapRef.current,
            position: new kakao.maps.LatLng(p.lat, p.lng),
            image,
            zIndex: 2,
          });

          attachInfoWindowToMarker(kakao, marker, overlayRef, mapRef, p.info);

          wishlistMarkersRef.current.push(marker);
        });

        if (fit && points.length > 0) {
          const bounds = new kakao.maps.LatLngBounds();
          points.forEach((p) =>
            bounds.extend(new kakao.maps.LatLng(p.lat, p.lng))
          );
          mapRef.current.setBounds(bounds);
        }
      },

      // 공통
      fitBounds(points) {
        const kakao = (window as any).kakao;
        if (!mapRef.current || !kakao || points.length === 0) return;
        const bounds = new kakao.maps.LatLngBounds();
        points.forEach((p) =>
          bounds.extend(new kakao.maps.LatLng(p.lat, p.lng))
        );
        mapRef.current.setBounds(bounds);
      },

      openInfoWindow(p, html) {
        const kakao = (window as any).kakao;
        if (!mapRef.current || !overlayRef.current || !kakao) return;

        const pos = new kakao.maps.LatLng(p.lat, p.lng);

        // 기존 오버레이 닫기
        overlayRef.current.setMap(null);

        // 새 컨텐츠/위치 설정
        overlayRef.current.setContent(html);
        overlayRef.current.setPosition(pos);

        overlayRef.current.setMap(mapRef.current);
      },

      fitBoundsWithPadding(points, padding) {
        const kakao = (window as any).kakao;
        if (!mapRef.current || !kakao || points.length === 0) return;

        const bounds = new kakao.maps.LatLngBounds();
        points.forEach((p) =>
          bounds.extend(new kakao.maps.LatLng(p.lat, p.lng))
        );

        const { top = 0, right = 0, bottom = 0, left = 0 } = padding ?? {};

        (mapRef.current as any).setBounds(bounds, top, right, bottom, left);
      },
    };
  });

  return (
    <div
      ref={containerRef}
      className={`w-full h-full bg-gray-100 ${className}`}
      aria-label="Kakao Map"
    />
  );
});

export default MapCanvas;
