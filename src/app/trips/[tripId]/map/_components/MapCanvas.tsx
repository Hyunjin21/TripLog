// "use client";

// import {
//   useEffect,
//   useRef,
//   useState,
//   forwardRef,
//   useImperativeHandle,
// } from "react";

// type LatLng = { lat: number; lng: number };

// export type MapHandle = {
//   // 기본 컨트롤
//   setCenter: (p: LatLng, level?: number) => void;
//   getCenter: () => LatLng | null;
//   getLevel: () => number | null;

//   // 🔵 검색 마커
//   clearMarkers: () => void;
//   addMarker: (p: LatLng, title?: string) => void;
//   setMarkers: (points: (LatLng & { title?: string })[], fit?: boolean) => void;

//   // 🟢 위시리스트 마커
//   clearWishlistMarkers: () => void;
//   addWishlistMarker: (p: LatLng, title?: string) => void;
//   setWishlistMarkers: (
//     points: (LatLng & { title?: string })[],
//     fit?: boolean
//   ) => void;

//   // 공통
//   fitBounds: (points: LatLng[]) => void;
//   openInfoWindow: (p: LatLng, html: string) => void;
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
// const SEARCH_MARKER_IMG_SRC = "/icons/marker_search_Icon.png";
// // 🟢 위시리스트 마커 이미지
// const WISHLIST_MARKER_IMG_SRC = "/icons/marker_wish_Icon.png";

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

//   // 🔵 검색 마커
//   const markersRef = useRef<any[]>([]);

//   // 🟢 위시리스트 마커
//   const wishlistMarkersRef = useRef<any[]>([]);

//   const infoRef = useRef<any | null>(null);
//   const clustererRef = useRef<any | null>(null);
//   const [loaded, setLoaded] = useState(false);

//   // Kakao SDK 로드
//   useEffect(() => {
//     if (typeof window === "undefined") return;

//     if ((window as any).kakao?.maps) {
//       setLoaded(true);
//       return;
//     }

//     const existing = document.getElementById("kakao-sdk");
//     if (existing) {
//       (window as any).kakao?.maps?.load?.(() => setLoaded(true));
//       return;
//     }

//     const src = `https://dapi.kakao.com/v2/maps/sdk.js?autoload=false&appkey=${process.env.NEXT_PUBLIC_KAKAO_JAVASCRIPT_KEY}&libraries=services,clusterer`;
//     const s = document.createElement("script");
//     s.id = "kakao-sdk";
//     s.src = src;
//     s.async = true;
//     s.onload = () => {
//       (window as any).kakao.maps.load(() => {
//         console.log("[KAKAO] SDK loaded");
//         setLoaded(true);
//       });
//     };
//     s.onerror = (e) => {
//       console.error("[KAKAO] sdk load error", e);
//     };
//     document.head.appendChild(s);
//   }, []);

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

//     // 인포윈도우 인스턴스 하나를 재사용
//     infoRef.current = new kakao.maps.InfoWindow({ zIndex: 3 });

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

//       // 🔵 검색 마커 정리
//       if (clustererRef.current) {
//         clustererRef.current.clear();
//         clustererRef.current = null;
//       }
//       markersRef.current.forEach((m) => m.setMap(null));
//       markersRef.current = [];

//       // 🟢 위시리스트 마커 정리
//       wishlistMarkersRef.current.forEach((m) => m.setMap(null));
//       wishlistMarkersRef.current = [];

//       if (infoRef.current) {
//         infoRef.current.close();
//         infoRef.current = null;
//       }
//       mapRef.current = null;
//     };
//   }, [loaded, center.lat, center.lng, level, onMapReady, useClusterer]);

//   // 외부 제어 핸들
//   useImperativeHandle(ref, () => {
//     const kakao = (window as any).kakao;

//     return {
//       // 기본 컨트롤
//       setCenter(p, lvl) {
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

//       // 🔵 검색 마커
//       clearMarkers() {
//         if (clustererRef.current) {
//           clustererRef.current.clear();
//         }
//         markersRef.current.forEach((m) => m.setMap(null));
//         markersRef.current = [];
//       },
//       addMarker(p, title) {
//         if (!mapRef.current || !kakao) return;

//         const image = new kakao.maps.MarkerImage(
//           SEARCH_MARKER_IMG_SRC,
//           new kakao.maps.Size(32, 34)
//         );

//         const marker = new kakao.maps.Marker({
//           map: useClusterer ? null : mapRef.current,
//           position: new kakao.maps.LatLng(p.lat, p.lng),
//           title,
//           image,
//           zIndex: 1, // 🔵 검색 마커는 아래
//         });

//         markersRef.current.push(marker);
//         if (useClusterer && clustererRef.current) {
//           clustererRef.current.addMarker(marker);
//         }
//       },
//       setMarkers(points, fit = true) {
//         if (!mapRef.current || !kakao) return;

//         // 기존 검색 마커들 제거
//         if (clustererRef.current) clustererRef.current.clear();
//         markersRef.current.forEach((m) => m.setMap(null));
//         markersRef.current = [];

//         const image = new kakao.maps.MarkerImage(
//           SEARCH_MARKER_IMG_SRC,
//           new kakao.maps.Size(32, 34)
//         );

//         const list: any[] = [];
//         points.forEach((p) => {
//           const m = new kakao.maps.Marker({
//             map: useClusterer ? null : mapRef.current,
//             position: new kakao.maps.LatLng(p.lat, p.lng),
//             title: p.title,
//             image,
//             zIndex: 1, // 🔵 검색 마커는 아래
//           });
//           list.push(m);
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
//       addWishlistMarker(p, title) {
//         if (!mapRef.current || !kakao) return;

//         const image = new kakao.maps.MarkerImage(
//           WISHLIST_MARKER_IMG_SRC,
//           new kakao.maps.Size(32, 34)
//         );

//         const marker = new kakao.maps.Marker({
//           map: mapRef.current,
//           position: new kakao.maps.LatLng(p.lat, p.lng),
//           title,
//           image,
//           zIndex: 2, // 🟢 위시 마커는 항상 위
//         });

//         wishlistMarkersRef.current.push(marker);
//       },
//       setWishlistMarkers(points, fit = true) {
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
//             title: p.title,
//             image,
//             zIndex: 2, // 🟢 위시 마커는 항상 위
//           });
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
//         if (!mapRef.current || !kakao || points.length === 0) return;
//         const bounds = new kakao.maps.LatLngBounds();
//         points.forEach((p) =>
//           bounds.extend(new kakao.maps.LatLng(p.lat, p.lng))
//         );
//         mapRef.current.setBounds(bounds);
//       },
//       openInfoWindow(p, html) {
//         if (!mapRef.current || !infoRef.current || !kakao) return;
//         infoRef.current.setContent(html);
//         infoRef.current.setPosition(
//           new kakao.maps.LatLng(p.lat, p.lng)
//         );
//         infoRef.current.open(mapRef.current);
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
  useState,
  forwardRef,
  useImperativeHandle,
} from "react";

type LatLng = { lat: number; lng: number };

export type MarkerInfo = {
  name: string;
  category?: string;
  address?: string;
  status?: string; // 예: "영업 중"
  hours?: string;  // 예: "09:00 ~ 18:00"
};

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
const SEARCH_MARKER_IMG_SRC = "/icons/marker_search_blue.png";
// 🟢 위시리스트 마커 이미지
const WISHLIST_MARKER_IMG_SRC = "/icons/marker_wish_green.png";
// 🔴 AI(챗봇) 마커 이미지
const CHATBOT_MARKER_IMG_SRC = "/icons/marker_chatbot_red.png";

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

  const infoRef = useRef<any | null>(null);
  const clustererRef = useRef<any | null>(null);
  const [loaded, setLoaded] = useState(false);

  // Kakao SDK 로드
  useEffect(() => {
    if (typeof window === "undefined") return;

    if ((window as any).kakao?.maps) {
      setLoaded(true);
      return;
    }

    const existing = document.getElementById("kakao-sdk");
    if (existing) {
      (window as any).kakao?.maps?.load?.(() => setLoaded(true));
      return;
    }

    const src = `https://dapi.kakao.com/v2/maps/sdk.js?autoload=false&appkey=${process.env.NEXT_PUBLIC_KAKAO_JAVASCRIPT_KEY}&libraries=services,clusterer`;
    const s = document.createElement("script");
    s.id = "kakao-sdk";
    s.src = src;
    s.async = true;
    s.onload = () => {
      (window as any).kakao.maps.load(() => {
        console.log("[KAKAO] SDK loaded");
        setLoaded(true);
      });
    };
    s.onerror = (e) => {
      console.error("[KAKAO] sdk load error", e);
    };
    document.head.appendChild(s);
  }, []);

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

    // 인포윈도우 인스턴스 하나를 재사용
    infoRef.current = new kakao.maps.InfoWindow({ zIndex: 3 });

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

      if (infoRef.current) {
        infoRef.current.close();
        infoRef.current = null;
      }
      mapRef.current = null;
    };
  }, [loaded, center.lat, center.lng, level, onMapReady, useClusterer]);

  // 외부 제어 핸들
  useImperativeHandle(ref, () => {
    const kakao = (window as any).kakao;

    // ✅ 인포윈도우 HTML 빌더
    const buildInfoHTML = (info: MarkerInfo) => {
      return `
        <div style="
          padding: 10px 12px;
          width: 230px;
          font-family: -apple-system, BlinkMacSystemFont, system-ui, sans-serif;
        ">
          <div style="font-size:15px; font-weight:700; margin-bottom:4px; color:#111827;">
            ${info.name}
          </div>

          ${info.category ? `
          <div style="font-size:13px; color:#6b7280; margin-bottom:4px;">
            ${info.category}
          </div>` : ""}

          ${info.address ? `
          <div style="font-size:13px; color:#4b5563; margin-bottom:6px; line-height:1.4;">
            ${info.address}
          </div>` : ""}

          ${info.status ? `
          <div style="font-size:13px; font-weight:600; color:#059669; margin-bottom:2px;">
            ${info.status}
          </div>` : ""}

          ${info.hours ? `
          <div style="font-size:13px; color:#374151;">
            ${info.hours}
          </div>` : ""}
        </div>
      `;
    };

    // ✅ 마커에 클릭 리스너 붙여서 인포윈도우 열기
    const attachInfoWindow = (marker: any, info?: MarkerInfo) => {
      if (!kakao || !marker || !info) return;

      kakao.maps.event.addListener(marker, "click", () => {
        if (!infoRef.current || !mapRef.current) return;

        const html = buildInfoHTML(info);
        infoRef.current.setContent(html);
        infoRef.current.open(mapRef.current, marker);
      });
    };

    return {
      // 기본 컨트롤
      setCenter(p, lvl) {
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
      },
      addMarker(p, info, kind = "search") {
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
          title: info?.name,
          image,
          zIndex,
        });

        attachInfoWindow(marker, info);

        markersRef.current.push(marker);
        if (useClusterer && clustererRef.current) {
          clustererRef.current.addMarker(marker);
        }
      },
      setMarkers(points, fit = true) {
        if (!mapRef.current || !kakao) return;

        // 기존 검색/AI 마커들 제거
        if (clustererRef.current) clustererRef.current.clear();
        markersRef.current.forEach((m) => m.setMap(null));
        markersRef.current = [];

        const image = new kakao.maps.MarkerImage(
          SEARCH_MARKER_IMG_SRC,
          new kakao.maps.Size(32, 34)
        );

        const list: any[] = [];
        points.forEach((p) => {
          const marker = new kakao.maps.Marker({
            map: useClusterer ? null : mapRef.current,
            position: new kakao.maps.LatLng(p.lat, p.lng),
            title: p.info?.name,
            image,
            zIndex: 1,
          });

          attachInfoWindow(marker, p.info);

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
        if (!mapRef.current || !kakao) return;

        const image = new kakao.maps.MarkerImage(
          WISHLIST_MARKER_IMG_SRC,
          new kakao.maps.Size(32, 34)
        );

        const marker = new kakao.maps.Marker({
          map: mapRef.current,
          position: new kakao.maps.LatLng(p.lat, p.lng),
          title: info?.name,
          image,
          zIndex: 2, // 🟢 위시 마커는 항상 위
        });

        attachInfoWindow(marker, info);

        wishlistMarkersRef.current.push(marker);
      },
      setWishlistMarkers(points, fit = true) {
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
            title: p.info?.name,
            image,
            zIndex: 2,
          });

          attachInfoWindow(marker, p.info);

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
        if (!mapRef.current || !kakao || points.length === 0) return;
        const bounds = new kakao.maps.LatLngBounds();
        points.forEach((p) =>
          bounds.extend(new kakao.maps.LatLng(p.lat, p.lng))
        );
        mapRef.current.setBounds(bounds);
      },
      openInfoWindow(p, html) {
        if (!mapRef.current || !infoRef.current || !kakao) return;
        infoRef.current.setContent(html);
        infoRef.current.setPosition(
          new kakao.maps.LatLng(p.lat, p.lng)
        );
        infoRef.current.open(mapRef.current);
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
