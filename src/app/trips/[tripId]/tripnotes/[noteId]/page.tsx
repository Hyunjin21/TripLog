import Link from "next/link";
import Image from "next/image";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import KakaoShareButton from "@/components/tripnote/KakaoShareButton";

// 타입 정의
type Params = { tripId: string; noteId: string };
type PageProps = { params: Promise<Params> };

type Me = {
  userId: string | number;
  nickname: string;
};

function formatDateLabel(dateStr?: string) {
  if (!dateStr) return "";
  const [y, m, d] = dateStr.split("-");
  return `${y}.${m}.${d}`;
}

// 사진 응답 타입
type PhotoLike = {
  photoId?: number;
  originalUrl?: string;
  coverUrl1200?: string;
  thumbUrl320?: string;
  detailUrl1024?: string;
  thumbUrl?: string;
  detailUrl?: string;
  createdAt?: string;
  cover?: boolean;
};

// 가장 보기 좋은 URL 하나 선택
function pickBestPhotoUrl(p: PhotoLike): string | undefined {
  return (
    p.coverUrl1200 ||
    p.detailUrl1024 ||
    p.detailUrl ||
    p.thumbUrl320 ||
    p.thumbUrl ||
    p.originalUrl
  );
}

type TripnoteDetailResponse = {
  tripnote: {
    noteId: number;
    travelDate: string;
    content: string;
    trip: {
      tripId: number;
      title: string;
    };
    photos?: {
      noteId: number;
      coverPhotoId: number | null;
      photos: PhotoLike[];
    };
    createdAt: string;
  };
};

type TripnotePhotosResponse = {
  tripnoteId: number;
  coverPhotoId: number | null;
  photos: PhotoLike[];
};

type TripnoteCoverResponse = {
  tripnoteId: number;
  coverPhotoId: number;
  coverPhoto: PhotoLike;
};

// SSR 공통 유틸
const API_BASE_URL = process.env.BACKEND_BASE_URL;

if (!API_BASE_URL) {
  console.error("[SSR] BACKEND_BASE_URL 이 설정되지 않았습니다.");
}

async function ssrGet<T>(
  path: string,
  cookieHeader: string,
  userId?: string | number,
): Promise<T> {
  if (!API_BASE_URL) {
    throw new Error("BACKEND_BASE_URL가 설정되지 않았습니다.");
  }

  const headersObj: Record<string, string> = {};
  if (cookieHeader) headersObj.cookie = cookieHeader;
  if (userId != null) headersObj["X-User-Id"] = String(userId);

  const res = await fetch(`${API_BASE_URL}${path}`, {
    method: "GET",
    headers: headersObj,
    cache: "no-store",
  });

  const text = await res.text();
  let data: any = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!res.ok) {
    if (res.status === 404) {
      throw new Error("NOT_FOUND");
    }

    const msg =
      (data && (data.message || data.error)) ||
      `API 오류: ${res.status}`;
    throw new Error(msg);
  }

  return data as T;
}

// SSR에서 현재 로그인 유저 조회
async function getInitialMe(cookieHeader: string): Promise<Me | null> {
  if (!API_BASE_URL) {
    console.error("[SSR] BACKEND_BASE_URL 이 설정되지 않았습니다.");
    return null;
  }

  try {
    const res = await fetch(`${API_BASE_URL}/api/user`, {
      method: "GET",
      headers: {
        cookie: cookieHeader,
      },
      cache: "no-store",
    });

    if (!res.ok) {
      // 401/403 비로그인 처리
      return null;
    }

    const data = (await res.json()) as any;
    return {
      userId: data.id,
      nickname: data.nickname,
    };
  } catch (e) {
    console.error("[SSR] /api/user error:", e);
    return null;
  }
}

// 특정 트립노트 상세페이지 (SSR 렌더링)
export default async function TripnoteDetailPage({ params }: PageProps) {
  const { tripId, noteId } = await params;

  const headersList = await headers();
  const cookieHeader = headersList.get("cookie") ?? "";

  const me = await getInitialMe(cookieHeader);

  // 비로그인 상태
  if (!me) {
    return (
      <section className="relative flex min-h-screen items-center justify-center bg-gray-50 p-4">
        <div className="w-full max-w-sm rounded-[20px] bg-[#FFFFFF] p-8 text-center shadow-xl">
          <p className="mb-6 text-lg font-medium text-[#323232]">
            로그인 후 상세 내용을 확인할 수 있어요.
          </p>
          <Link
            href="/auth/login"
            className="block w-full rounded-[10px] bg-[#008CFF] py-3 text-center text-sm font-bold text-[#FFFFFF] shadow-md transition-colors hover:bg-[#0070CC]"
          >
            로그인 하러 가기
          </Link>
        </div>
      </section>
    );
  }

  // 데이터 조회
  let detail: TripnoteDetailResponse | null = null;
  let imageUrls: string[] = [];
  let error: string | null = null;

  try {
    // 트립노트 상세
    const detailRes = await ssrGet<TripnoteDetailResponse>(
      `/api/trip-notes/${noteId}`,
      cookieHeader,
      me.userId,
    );
    detail = detailRes;
    const tripnote = detailRes.tripnote;

    // 사진 / 커버
    const [photosRes, coverRes] = await Promise.all([
      ssrGet<TripnotePhotosResponse>(
        `/api/trip-notes/${noteId}/photos`,
        cookieHeader,
        me.userId,
      ).catch(() => null),
      ssrGet<TripnoteCoverResponse>(
        `/api/trip-notes/${noteId}/photos/cover`,
        cookieHeader,
        me.userId,
      ).catch(() => null),
    ]);

    let urls: string[] = [];

    // 대표 사진 있으면 첫 번째로
    if (coverRes && (coverRes as TripnoteCoverResponse).coverPhoto) {
      const coverUrl = pickBestPhotoUrl(
        (coverRes as TripnoteCoverResponse).coverPhoto,
      );
      if (coverUrl) urls.push(coverUrl);
    }

    const photosApi = (photosRes as TripnotePhotosResponse | null)?.photos ?? [];
    const photosFromDetail = tripnote.photos?.photos ?? [];
    const basePhotos =
      photosApi.length > 0 ? photosApi : photosFromDetail;

    const coverPhotoId =
      (photosRes as TripnotePhotosResponse | null)?.coverPhotoId ??
      tripnote.photos?.coverPhotoId ??
      null;

    if (basePhotos && basePhotos.length > 0) {
      for (const p of basePhotos) {
        // 이미 대표 사진으로 쓴 것은 중복 제외
        if (coverPhotoId && p.photoId === coverPhotoId) continue;
        const url = pickBestPhotoUrl(p);
        if (url) urls.push(url);
      }
    }

    imageUrls = Array.from(new Set(urls));
  } catch (e: any) {
    console.error("[TripnoteDetail SSR] error:", e);
    if (e?.message === "NOT_FOUND") {
      notFound();
    }
    error =
      e?.message ?? "트립노트를 불러오는 중 오류가 발생했습니다.";
    detail = null;
    imageUrls = [];
  }

  // 파생 데이터
  const hasImages = imageUrls.length > 0;
  const [first, ...rest] = hasImages ? imageUrls : [];

  const travelDate = detail?.tripnote.travelDate;
  const dateText = travelDate ? formatDateLabel(travelDate) : "";

  const tripTitle = detail?.tripnote.trip?.title;
  const title =
    tripTitle ||
    (travelDate ? formatDateLabel(travelDate) : "") ||
    "오늘의 트립노트";

  const content =
    detail?.tripnote.content ??
    (error ? error : "내용이 없습니다.");

  
  return (
    <section className="relative min-h-screen bg-gray-50 pb-20">
      {/* Hero */}
      <div className="relative h-[250px] md:h-[300px]">
        {first ? (
          <Image
            src={first}
            alt="트립노트 커버 이미지"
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
          {/* 상단 네비게이션 */}
          <div className="mb-6 flex justify-start">
            <Link
              href="/tripnotes"
              className="inline-flex items-center text-sm font-medium text-[#646464] transition-colors hover:text-[#008CFF]"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="mr-1"
              >
                <polyline points="15 18 9 12 15 6"></polyline>
              </svg>
              목록으로 돌아가기
            </Link>
          </div>

          {/* 제목 영역 */}
          <div className="mb-8 text-center">
            {dateText && (
              <span className="mb-3 inline-block rounded-[8px] bg-blue-50 px-3 py-1 text-sm font-bold text-[#008CFF]">
                {dateText}
              </span>
            )}
            <h1 className="text-2xl font-bold leading-tight text-[#323232] md:text-3xl">
              {title}
            </h1>
          </div>

          {/* 에러 메시지 (있을 때만) */}
          {error && (
            <div className="mb-6 rounded-[8px] border border-red-200 bg-red-50 px-3 py-2 text-[14px] text-[#323232]">
              {error}
            </div>
          )}

          {/* 이미지 레이아웃 */}
          {hasImages && (
            <div className="mb-4 w-full overflow-x-auto pb-2 custom-scrollbar">
              <div className="flex h-[300px] w-max gap-3">
                {/* 첫 번째 이미지 (300x300) */}
                {first && (
                  <div className="relative h-full w-[300px] shrink-0 overflow-hidden rounded-[12px]">
                    <Image
                      src={first}
                      alt="대표 이미지"
                      fill
                      className="object-cover transition-transform duration-500 hover:scale-105"
                    />
                  </div>
                )}

                {/* 총 7장 미만 → 나머지를 300x300으로 나열 */}
                {imageUrls.length < 7 ? (
                  rest.map((src, i) => (
                    <div
                      key={i}
                      className="relative h-full w-[300px] shrink-0 overflow-hidden rounded-[12px]"
                    >
                      <Image
                        src={src}
                        alt={`추가 이미지 ${i + 2}`}
                        fill
                        className="object-cover transition-transform duration-500 hover:scale-105"
                      />
                    </div>
                  ))
                ) : (
                  rest.length > 0 && (
                    <div className="grid h-full grid-flow-col grid-rows-2 gap-3">
                      {rest.map((src, i) => (
                        <div
                          key={i}
                          className="relative h-[144px] w-[144px] shrink-0 overflow-hidden rounded-[12px]"
                        >
                          <Image
                            src={src}
                            alt={`추가 이미지 ${i + 2}`}
                            fill
                            className="object-cover transition-transform duration-500 hover:scale-105"
                          />
                        </div>
                      ))}
                    </div>
                  )
                )}
              </div>
            </div>
          )}

          {/* 스크롤 안내 문구 */}
          {hasImages && imageUrls.length >= 3 && (
            <p className="mb-6 text-center text-xs text-[#959595]">
              오른쪽으로 스크롤하여 더 많은 사진을 확인하세요
            </p>
          )}

          {/* 본문 내용 */}
          <div className="mb-10 max-w-none whitespace-pre-line text-[15px] leading-relaxed text-[#323232] md:text-base">
            {content}
          </div>

          {/* 공유 영역 */}
          <div className="mt-auto flex items-center justify-between border-t border-[#E5E5E5] pt-6">
            <p className="text-sm text-[#959595]">
              여행의 순간을 공유해보세요
            </p>
            {detail && (
              <KakaoShareButton
                noteId={detail.tripnote.noteId}
                tripTitle={title}
                travelDate={travelDate}
                coverImageUrl={first}
                ownerNickname={me.nickname}
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
