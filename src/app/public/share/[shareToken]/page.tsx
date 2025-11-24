import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

// 타입 정의
type PublicShareMetaResponse = {
  noteId: number;
  tripId: number;
  tripTitle: string;
  ownerNickname: string;
  travelDate: string;         
  coverImageUrl: string | null;
  createdAt: string;
  content?: string | null;    
};

type PublicSharePhoto = {
  photoId: number;
  originalUrl?: string;
  coverUrl1200?: string;
  detailUrl1024?: string;
  thumbUrl320?: string;
  cover?: boolean;
};

type PublicSharePhotosResponse = {
  noteId: number;
  photos: PublicSharePhoto[];
};

type Params = { shareToken: string };
type PageProps = { params: Promise<Params> };

const API_BASE_URL = process.env.BACKEND_BASE_URL;
const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.triplog.shop";

// 공용 유틸 
function formatDateLabel(dateStr?: string) {
  if (!dateStr) return "";
  const [y, m, d] = dateStr.split("-");
  return `${y}.${m}.${d}`;
}

// 가장 보기 좋은 URL 하나 선택
function pickBestPhotoUrl(p: PublicSharePhoto): string | undefined {
  return (
    p.coverUrl1200 ||
    p.detailUrl1024 ||
    p.thumbUrl320 ||
    p.originalUrl
  );
}

// API 호출 유틸
async function fetchShareMeta(
  shareToken: string,
): Promise<PublicShareMetaResponse | null> {
  if (!API_BASE_URL) {
    console.error("[PublicShare] BACKEND_BASE_URL 이 설정되지 않았습니다.");
    return null;
  }

  try {
    const res = await fetch(
      `${API_BASE_URL}/api/public/share/${shareToken}`,
      { cache: "no-store" }, // 항상 최신 메타 정보 사용
    );
    if (!res.ok) return null;
    return res.json();
  } catch (e) {
    console.error("[PublicShare] fetchShareMeta error:", e);
    return null;
  }
}

async function fetchSharePhotos(
  shareToken: string,
): Promise<PublicSharePhotosResponse | null> {
  if (!API_BASE_URL) {
    console.error("[PublicShare] BACKEND_BASE_URL 이 설정되지 않았습니다.");
    return null;
  }

  try {
    const res = await fetch(
      `${API_BASE_URL}/api/public/share/${shareToken}/photos`,
      { cache: "no-store" },
    );
    if (!res.ok) return null;
    return res.json();
  } catch (e) {
    console.error("[PublicShare] fetchSharePhotos error:", e);
    return null;
  }
}

// SEO / 카카오 미리보기용 메타 태그 
export async function generateMetadata(
  { params }: PageProps,
): Promise<Metadata> {
  const { shareToken } = await params;

  const meta = await fetchShareMeta(shareToken);

  // 유효하지 않은 토큰이거나 에러일 경우 기본 메타
  if (!meta) {
    return {
      title: "오늘의 트립노트",
      description: "소중한 여행의 순간을 공유하는 TripLog",
    };
  }

  const {
    tripTitle,
    ownerNickname,
    travelDate,
    coverImageUrl,
    content,
  } = meta;

  const dateText = formatDateLabel(travelDate);
  const pageTitle = tripTitle || `${dateText} 오늘의 트립노트`;

  const baseDescription =
    content && content.trim().length > 0
      ? content.trim()
      : `${ownerNickname}님이 소중한 여행의 순간을 공유하셨습니다. 오늘의 트립노트로 만나보세요.`;

  // OG / Twitter 카드 자르기
  const shortDescription =
    baseDescription.length > 120
      ? baseDescription.slice(0, 117) + "..."
      : baseDescription;

  const datePrefix = dateText ? `${dateText} · ` : "";
  const description = `${datePrefix}${shortDescription}`;

  const url = `${SITE_URL}/public/share/${shareToken}`;

  return {
    title: pageTitle,
    description,
    openGraph: {
      title: pageTitle,
      description,
      url,
      type: "article",
      images: coverImageUrl ? [{ url: coverImageUrl }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: pageTitle,
      description,
      images: coverImageUrl ? [coverImageUrl] : undefined,
    },
  };
}

// 공유된 트립노트 상세페이지 SSR
export default async function PublicSharePage({ params }: PageProps) {
  const { shareToken } = await params;

  const [meta, photosRes] = await Promise.all([
    fetchShareMeta(shareToken),
    fetchSharePhotos(shareToken),
  ]);

  if (!meta) {
    notFound();
  }

  const {
    tripTitle,
    ownerNickname,
    travelDate,
    coverImageUrl,
    content,
  } = meta!;

  const dateText = formatDateLabel(travelDate);
  const titleText = tripTitle || `${dateText}의 여행`;

  const photoList = photosRes?.photos ?? [];
  const hasImages = photoList.length > 0 || !!coverImageUrl;

  const mainImage =
    coverImageUrl ||
    (photoList.length > 0 ? pickBestPhotoUrl(photoList[0]) ?? "" : "");

  const subImages =
    photoList.length > 1
      ? photoList
          .slice(1)
          .map((p) => pickBestPhotoUrl(p))
          .filter((url): url is string => Boolean(url))
      : [];

  const bodyText =
    (content && content.trim().length > 0
      ? content.trim()
      : `${ownerNickname}님이 ${dateText}에 다녀온 "${titleText}" 여행을 공유했어요.`) +
    "\n\nTripLog에서 오늘의 트립노트를 만나보세요.";

  return (
    <section className="relative">
      {/* 배경 이미지 */}
      <div className="fixed inset-0 -z-10">
        <Image
          src="/images/BackgroundImage.jpg"
          alt="트립노트 배경 이미지"
          fill
          priority
          className="object-cover"
        />
        <div className="absolute inset-0 bg-black/50" />
      </div>

      {/* 중앙 카드 레이아웃 */}
      <div
        className="fixed inset-0 z-[50] flex items-center justify-center"
        aria-label="공개 트립노트 상세보기"
      >
        <div className="relative z-10 flex h-[800px] max-h-[90vh] w-[750px] flex-col rounded-[10px] bg-white p-[40px] shadow-md">
          {/* 상단 중앙 타이틀 */}
          <div className="mb-[15px] text-center">
            <p className="text-[32px] font-bold">오늘의 트립노트</p>
            <p className="text-[18px] text-gray-600">
              {ownerNickname}님의 소중한 여행 기록
            </p>
          </div>

          {/* 제목 + 날짜 */}
          <div className="mb-[10px] flex flex-col gap-[4px]">
            <div className="flex items-center gap-[12px]">
              <p className="text-[22px] font-bold">{titleText}</p>
              {dateText && (
                <span className="text-[22px] font-bold">
                  {dateText}
                </span>
              )}
            </div>
          </div>

          {/* 이미지 영역 */}
          {hasImages && (
            <div className="mb-[20px] w-full overflow-x-auto [-webkit-overflow-scrolling:touch]">
              <div className="flex w-max gap-[20px] pr-[20px]">
                {mainImage && (
                  <div className="aspect-square w-[300px] shrink-0 overflow-hidden rounded-[10px]">
                    <Image
                      src={mainImage}
                      alt="대표 이미지"
                      width={600}
                      height={600}
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}
                {subImages.length > 0 && (
                  <div className="grid grid-flow-col grid-rows-2 gap-[20px]">
                    {subImages.map((src, i) => (
                      <div
                        key={i}
                        className="aspect-square w-[140px] shrink-0 overflow-hidden rounded-[10px]"
                      >
                        <Image
                          src={src}
                          alt={`추가 이미지 ${i + 1}`}
                          width={400}
                          height={400}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 본문 영역 */}
          <div className="mb-[20px] flex-1 overflow-y-auto pr-2">
            <p className="whitespace-pre-line text-[22px]">
              {bodyText}
            </p>
          </div>

          <div className="mt-auto h-[10px]" />
        </div>
      </div>
    </section>
  );
}
