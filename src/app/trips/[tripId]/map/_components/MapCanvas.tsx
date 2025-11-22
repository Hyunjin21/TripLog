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
//   setCenter: (p: LatLng, level?: number) => void;
//   getCenter: () => LatLng | null;
//   getLevel: () => number | null;
//   clearMarkers: () => void;
//   addMarker: (p: LatLng, title?: string) => void;
//   setMarkers: (points: (LatLng & { title?: string })[], fit?: boolean) => void;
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
//   const markersRef = useRef<any[]>([]);
//   const infoRef = useRef<any | null>(null);
//   const clustererRef = useRef<any | null>(null);
//   const [loaded, setLoaded] = useState(false);
  

//   // Kakao SDK 로드
//   useEffect(() => {
//     if (typeof window === "undefined") return;

//     // 키 없으면 즉시 경고
//     // if (!KAKAO_KEY) {
//     //   console.error(
//     //     "[KAKAO] NEXT_PUBLIC_KAKAO_MAP_APP_KEY 가 설정되어 있지 않습니다."
//     //   );
//     //   return;
//     // }

//     // 이미 로드되어 있으면 바로 OK
//     if ((window as any).kakao?.maps) {
//       setLoaded(true);
//       return;
//     }

//     // script 태그가 있으면 로드 완료 콜백만 대기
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
//     map.addControl(new kakao.maps.ZoomControl(), kakao.maps.ControlPosition.RIGHT);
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
//       // 마커/클러스터 정리
//       if (clustererRef.current) {
//         clustererRef.current.clear();
//         clustererRef.current = null;
//       }
//       markersRef.current.forEach((m) => m.setMap(null));
//       markersRef.current = [];
//       if (infoRef.current) {
//         infoRef.current.close();
//         infoRef.current = null;
//       }
//       mapRef.current = null;
//     };
//   }, [loaded]);

//   // 외부 제어 핸들
//   useImperativeHandle(ref, () => ({
//     setCenter(p, lvl) {
//       if (!mapRef.current) return;
//       const kakao = (window as any).kakao;
//       if (typeof lvl === "number") mapRef.current.setLevel(lvl);
//       mapRef.current.setCenter(new kakao.maps.LatLng(p.lat, p.lng));
//     },
//     getCenter() {
//       if (!mapRef.current) return null;
//       const c = mapRef.current.getCenter();
//       return { lat: c.getLat(), lng: c.getLng() };
//     },
//     getLevel() {
//       if (!mapRef.current) return null;
//       return mapRef.current.getLevel();
//     },
//     clearMarkers() {
//       if (clustererRef.current) {
//         clustererRef.current.clear();
//       }
//       markersRef.current.forEach((m) => m.setMap(null));
//       markersRef.current = [];
//     },
//     addMarker(p, title) {
//       if (!mapRef.current) return;
//       const kakao = (window as any).kakao;
//       const marker = new kakao.maps.Marker({
//         map: useClusterer ? null : mapRef.current,
//         position: new kakao.maps.LatLng(p.lat, p.lng),
//         title,
//       });
//       markersRef.current.push(marker);
//       if (useClusterer && clustererRef.current) {
//         clustererRef.current.addMarker(marker);
//       }
//     },
//     setMarkers(points, fit = true) {
//       if (!mapRef.current) return;
//       // 모두 초기화 후 한 번에 세팅
//       if (clustererRef.current) clustererRef.current.clear();
//       markersRef.current.forEach((m) => m.setMap(null));
//       markersRef.current = [];

//       const kakao = (window as any).kakao;
//       const list: any[] = [];
//       points.forEach((p) => {
//         const m = new kakao.maps.Marker({
//           map: useClusterer ? null : mapRef.current,
//           position: new kakao.maps.LatLng(p.lat, p.lng),
//           title: p.title,
//         });
//         list.push(m);
//       });
//       markersRef.current = list;

//       if (useClusterer && clustererRef.current) {
//         clustererRef.current.addMarkers(list);
//       }

//       if (fit && points.length > 0) {
//         const bounds = new kakao.maps.LatLngBounds();
//         points.forEach((p) =>
//           bounds.extend(new kakao.maps.LatLng(p.lat, p.lng))
//         );
//         mapRef.current.setBounds(bounds);
//       }
//     },
//     fitBounds(points) {
//       if (!mapRef.current || points.length === 0) return;
//       const kakao = (window as any).kakao;
//       const bounds = new kakao.maps.LatLngBounds();
//       points.forEach((p) => bounds.extend(new kakao.maps.LatLng(p.lat, p.lng)));
//       mapRef.current.setBounds(bounds);
//     },
//     openInfoWindow(p, html) {
//       if (!mapRef.current || !infoRef.current) return;
//       const kakao = (window as any).kakao;
//       infoRef.current.setContent(html);
//       infoRef.current.setPosition(new kakao.maps.LatLng(p.lat, p.lng));
//       infoRef.current.open(mapRef.current);
//     },
//   }));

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

export type MapHandle = {
  // 기본 컨트롤
  setCenter: (p: LatLng, level?: number) => void;
  getCenter: () => LatLng | null;
  getLevel: () => number | null;

  // 🔵 검색 마커
  clearMarkers: () => void;
  addMarker: (p: LatLng, title?: string) => void;
  setMarkers: (points: (LatLng & { title?: string })[], fit?: boolean) => void;

  // 🟢 위시리스트 마커
  clearWishlistMarkers: () => void;
  addWishlistMarker: (p: LatLng, title?: string) => void;
  setWishlistMarkers: (
    points: (LatLng & { title?: string })[],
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
const SEARCH_MARKER_IMG_SRC = "/icons/marker_search_Icon.png";
// 🟢 위시리스트 마커 이미지
const WISHLIST_MARKER_IMG_SRC = "/icons/marker_wish_Icon.png";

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

  // 🔵 검색 마커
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

      // 🔵 검색 마커 정리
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

      // 🔵 검색 마커
      clearMarkers() {
        if (clustererRef.current) {
          clustererRef.current.clear();
        }
        markersRef.current.forEach((m) => m.setMap(null));
        markersRef.current = [];
      },
      addMarker(p, title) {
        if (!mapRef.current || !kakao) return;

        const image = new kakao.maps.MarkerImage(
          SEARCH_MARKER_IMG_SRC,
          new kakao.maps.Size(32, 34)
        );

        const marker = new kakao.maps.Marker({
          map: useClusterer ? null : mapRef.current,
          position: new kakao.maps.LatLng(p.lat, p.lng),
          title,
          image,
          zIndex: 1, // 🔵 검색 마커는 아래
        });

        markersRef.current.push(marker);
        if (useClusterer && clustererRef.current) {
          clustererRef.current.addMarker(marker);
        }
      },
      setMarkers(points, fit = true) {
        if (!mapRef.current || !kakao) return;

        // 기존 검색 마커들 제거
        if (clustererRef.current) clustererRef.current.clear();
        markersRef.current.forEach((m) => m.setMap(null));
        markersRef.current = [];

        const image = new kakao.maps.MarkerImage(
          SEARCH_MARKER_IMG_SRC,
          new kakao.maps.Size(32, 34)
        );

        const list: any[] = [];
        points.forEach((p) => {
          const m = new kakao.maps.Marker({
            map: useClusterer ? null : mapRef.current,
            position: new kakao.maps.LatLng(p.lat, p.lng),
            title: p.title,
            image,
            zIndex: 1, // 🔵 검색 마커는 아래
          });
          list.push(m);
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
      addWishlistMarker(p, title) {
        if (!mapRef.current || !kakao) return;

        const image = new kakao.maps.MarkerImage(
          WISHLIST_MARKER_IMG_SRC,
          new kakao.maps.Size(32, 34)
        );

        const marker = new kakao.maps.Marker({
          map: mapRef.current,
          position: new kakao.maps.LatLng(p.lat, p.lng),
          title,
          image,
          zIndex: 2, // 🟢 위시 마커는 항상 위
        });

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
            title: p.title,
            image,
            zIndex: 2, // 🟢 위시 마커는 항상 위
          });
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
