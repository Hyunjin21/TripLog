// src/app/trips/[tripId]/map/_lib/attachInfoWindowToMarker.ts
"use client";

import type { MutableRefObject } from "react";
import type { MarkerInfo } from "./buildInfoWindowHtml";
import { buildInfoWindowHtml } from "./buildInfoWindowHtml";

/**
 * 마커 클릭 시 커스텀 오버레이(카드)를 열어주는 유틸
 */
export function attachInfoWindowToMarker(
  kakao: any,
  marker: any,
  overlayRef: MutableRefObject<any>,
  mapRef: MutableRefObject<any>,
  info?: MarkerInfo
) {
  if (!kakao || !marker || !info) return;

  kakao.maps.event.addListener(marker, "click", () => {
    if (!overlayRef.current || !mapRef.current) return;

    const html = buildInfoWindowHtml(info);
    overlayRef.current.setContent(html);
    overlayRef.current.setPosition(marker.getPosition());
    overlayRef.current.setMap(mapRef.current);
  });
}
