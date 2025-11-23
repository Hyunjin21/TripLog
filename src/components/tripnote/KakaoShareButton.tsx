"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

declare global {
  interface Window {
    Kakao: any;
  }
}

type Props = {
  noteId: number;
  tripTitle: string;
  travelDate?: string;
  coverImageUrl?: string;
  ownerNickname?: string;
};

function formatDateLabel(dateStr?: string) {
  if (!dateStr) return "";
  const [y, m, d] = dateStr.split("-");
  return `${y}.${m}.${d}`;
}

export default function KakaoShareButton({
  noteId,
  tripTitle,
  travelDate,
  coverImageUrl,
  ownerNickname,
}: Props) {
  const [loading, setLoading] = useState(false);
  const [initialized, setInitialized] = useState(false);

  // 카카오 JS SDK 로드 + Kakao.init
  useEffect(() => {
    if (typeof window === "undefined") return;

    const initKakao = () => {
      try {
        if (!window.Kakao) return;

        const jsKey = process.env.NEXT_PUBLIC_KAKAO_JAVASCRIPT_KEY;
        if (!jsKey) {
          console.error(
            "[KakaoShare] NEXT_PUBLIC_KAKAO_JAVASCRIPT_KEY가 설정되지 않았습니다.",
          );
          return;
        }

        if (!window.Kakao.isInitialized?.()) {
          window.Kakao.init(jsKey);
        }
        setInitialized(true);
      } catch (e) {
        console.error("[KakaoShare] Kakao.init error:", e);
      }
    };

    // 이미 로드/초기화된 경우 바로 사용
    if (window.Kakao && window.Kakao.isInitialized?.()) {
      setInitialized(true);
      return;
    }

    // 스크립트 중복 로드 방지
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src^="https://t1.kakaocdn.net/kakao_js_sdk"]',
    );
    if (existing) {
      existing.addEventListener("load", initKakao);
      return () => existing.removeEventListener("load", initKakao);
    }

    // 최초 로드 시 스크립트 동적 추가
    const script = document.createElement("script");
    script.src =
      "https://t1.kakaocdn.net/kakao_js_sdk/2.7.2/kakao.min.js";
    script.async = true;
    script.crossOrigin = "anonymous";
    script.onload = initKakao;
    document.head.appendChild(script);

    return () => {
      script.onload = null;
    };
  }, []);

  const handleClick = async () => {
    if (loading) return;

    if (!initialized) {
      alert("카카오 SDK 로딩 중입니다. 잠시 후 다시 시도해주세요.");
      return;
    }

    try {
      setLoading(true);

      // 공유 링크 생성 API 호출
      const res = await fetch("/api/share-links", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ noteId }),
      });

      if (!res.ok) {
        const text = await res.text();
        console.error("[KakaoShare] /api/share-links error:", text);
        throw new Error("공유 링크를 생성하지 못했어요.");
      }

      const data = await res.json();
      const shareToken: string = data.shareToken;
      const backendUrl: string | undefined = data.url;

      // 실제 공유 URL 만들기
      const origin =
        typeof window !== "undefined"
          ? window.location.origin
          : process.env.NEXT_PUBLIC_SITE_URL ??
            "https://www.triplog.shop";

      const shareUrl =
        backendUrl && backendUrl.startsWith("http")
          ? backendUrl
          : `${origin}/public/share/${shareToken}`;

      // 카카오 메시지 payload 구성
      const dateLabel = formatDateLabel(travelDate);
      const nickname = ownerNickname ?? "누군가";

      // 제목 · 날짜
      const baseTitle =
        tripTitle ||
        (dateLabel
          ? `${dateLabel} 오늘의 트립노트`
          : "오늘의 트립노트");

      const title = dateLabel ? `${baseTitle} · ${dateLabel}` : baseTitle;

      // 설명
      const description = `${nickname}님이 소중한 여행의 순간을 공유했어요. 오늘의 트립노트로 만나보세요.`;

      // 대표 이미지 (없으면 기본 이미지)
      const imageUrl =
        coverImageUrl ?? `${origin}/images/BackgroundImage.jpg`;

      // 카카오톡 공유 호출
      window.Kakao.Share.sendDefault({
        objectType: "feed",
        content: {
          title, 
          description, 
          imageUrl,
          link: {
            mobileWebUrl: shareUrl,
            webUrl: shareUrl,
          },
        },
        buttons: [
          {
            title: "자세히 보기",
            link: {
              mobileWebUrl: shareUrl,
              webUrl: shareUrl,
            },
          },
        ],
      });
    } catch (e: any) {
      console.error("[KakaoShare] share error:", e);
      alert(
        e?.message ??
          "카카오톡으로 공유하는 중 오류가 발생했습니다.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={loading}
      className="flex cursor-pointer items-center gap-[6px]"
    >
      <Image
        src="/icons/ShareIcon.svg"
        alt="공유하기"
        width={20}
        height={20}
      />
      <span className="text-[14px] font-medium">
        {loading ? "공유 준비 중..." : "공유하기"}
      </span>
    </button>
  );
}
