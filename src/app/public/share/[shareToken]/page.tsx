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

// 공유된 트립노트 상세페이지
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

  // 나머지 이미지(메인 제외) → URL 기준으로 필터링
  const subImages = photoList
    .map((p) => pickBestPhotoUrl(p))
    .filter(
      (url): url is string =>
        Boolean(url) && url !== mainImage,
    );

  // 메인/서브 전체를 하나의 갤러리로
  const allImages = [mainImage, ...subImages].filter(Boolean);
  const uniqueImages = Array.from(new Set(allImages));

  const bodyText =
    (content && content.trim().length > 0
      ? content.trim()
      : `${ownerNickname}님이 ${dateText}에 다녀온 "${titleText}" 여행을 공유했어요.`) +
    "\n\nTripLog에서 오늘의 트립노트를 만나보세요.";

  return (
    <section className="relative min-h-screen bg-gray-50 pb-20">
      {/* Hero */}
      <div className="relative h-[250px] md:h-[300px]">
        {mainImage ? (
          <Image
            src={mainImage}
            alt="공유된 트립노트 대표 이미지"
            fill
            className="object-cover blur-sm opacity-60"
          />
        ) : (
          <Image
            src="/images/BackgroundImage.jpg"
            alt="기본 배경 이미지"
            fill
            className="object-cover opacity-60"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 to-transparent" />
      </div>

      {/* 메인 카드 컨테이너 */}
      <div className="relative z-10 mx-auto -mt-20 w-full max-w-[900px] px-4">
        <div className="min-h-[600px] rounded-[20px] bg-[#FFFFFF] p-6 shadow-xl ring-1 ring-black/5 md:p-10">
          {/* 날짜 + 제목 + 소제목 */}
          <div className="mb-8 text-center">
            <div className="flex flex-col items-center gap-2">
              {dateText && (
                <span className="mb-3 inline-block rounded-[8px] bg-blue-50 px-3 py-1 text-sm font-bold text-[#008CFF]">
                  {dateText}
                </span>
              )}
              <h2 className="text-2xl font-bold text-[#323232] md:text-3xl">
                {titleText}
              </h2>
              <p className="mt-2 text-sm text-[#646464] md:text-base">
                {ownerNickname}님의 소중한 여행 기록
              </p>
            </div>
          </div>

          {/* 사진 */}
          {hasImages && uniqueImages.length > 0 && (
            <div className="mb-8">
              <div className="w-full overflow-x-auto pb-2 custom-scrollbar">
                <div className="flex h-[300px] w-max gap-3">
                  {uniqueImages.map((src, i) => (
                    <div
                      key={i}
                      className="group relative h-full w-[300px] shrink-0 overflow-hidden rounded-[12px] shadow-sm"
                    >
                      <Image
                        src={src}
                        alt={`여행 사진 ${i + 1}`}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                  ))}
                </div>
              </div>
              {uniqueImages.length >= 3 && (
                <p className="mt-2 text-center text-xs text-[#959595]">
                  오른쪽으로 스크롤하여 더 많은 사진을 확인하세요
                </p>
              )}
            </div>
          )}

          {/* 본문 */}
          <div className="prose prose-lg mb-12 max-w-none whitespace-pre-line leading-relaxed text-[#323232]">
            {bodyText}
          </div>

          {/* 트립로그 버튼 */}
          <div className="border-t border-[#E5E5E5] pt-8 text-center">
            <p className="mb-4 text-sm text-[#959595]">
              나만의 여행 기록을 시작해보세요
            </p>
            <a
              href={SITE_URL}
              className="inline-flex h-[48px] items-center justify-center rounded-[10px] bg-[#008CFF] px-8 text-sm font-bold text-[#FFFFFF] shadow-md transition-colors hover:bg-[#0070CC]"
            >
              TripLog 시작하기
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
