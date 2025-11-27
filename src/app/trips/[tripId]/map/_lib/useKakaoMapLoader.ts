"use client";

import { useEffect, useState } from "react";

/**
 * Kakao Maps SDK 로더
 * - 스크립트가 이미 있으면 재사용
 * - 로딩 완료되면 true 반환
 */
export function useKakaoMapLoader(): boolean {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const anyWindow = window as any;

    // 이미 kakao.maps 로드된 경우
    if (anyWindow.kakao?.maps) {
      setLoaded(true);
      return;
    }

    // script 태그만 이미 있는 경우
    const existing = document.getElementById("kakao-sdk");
    if (existing) {
      anyWindow.kakao?.maps?.load?.(() => setLoaded(true));
      return;
    }

    // 신규 로드
    const src = `https://dapi.kakao.com/v2/maps/sdk.js?autoload=false&appkey=${
      process.env.NEXT_PUBLIC_KAKAO_JAVASCRIPT_KEY
    }&libraries=services,clusterer`;

    const script = document.createElement("script");
    script.id = "kakao-sdk";
    script.src = src;
    script.async = true;

    script.onload = () => {
      anyWindow.kakao.maps.load(() => {
        console.log("[KAKAO] SDK loaded");
        setLoaded(true);
      });
    };

    script.onerror = (e) => {
      console.error("[KAKAO] sdk load error", e);
    };

    document.head.appendChild(script);
  }, []);

  return loaded;
}
