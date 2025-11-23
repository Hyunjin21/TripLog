import Link from "next/link";
import Image from "next/image";
import { headers } from "next/headers";
import { notFound } from "next/navigation";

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

  // 404는 notFound()로 보낼 수 있도록 특별 처리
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

  if (!me) {
    // 비로그인 상태 안내
    return (
      <section className="relative">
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

        <div className="fixed inset-0 z-[50] flex items-center justify-center">
          <div className="w-[360px] rounded-[10px] bg-white p-[24px] text-center shadow-md">
            <p className="mb-3 text-[18px] font-semibold">
              트립노트 상세보기는 로그인 후 이용 가능합니다.
            </p>
            <Link
              href="/auth/login"
              className="inline-flex h-[40px] items-center justify-center rounded-[8px] bg-primary px-4 text-[14px] text-white"
            >
              로그인 하러 가기
            </Link>
          </div>
        </div>
      </section>
    );
  }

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

    // 대표 사진 있으면 가장 첫 번째 이미지로 배치
    if (coverRes && (coverRes as TripnoteCoverResponse).coverPhoto) {
      const coverUrl = pickBestPhotoUrl(
        (coverRes as TripnoteCoverResponse).coverPhoto,
      );
      if (coverUrl) urls.push(coverUrl);
    }

    // 사진 리스트
    const photosApi = photosRes as TripnotePhotosResponse | null;
    const photosFromPhotosApi = photosApi?.photos ?? [];
    const photosFromDetail = tripnote.photos?.photos ?? [];

    const basePhotos =
      photosFromPhotosApi.length > 0
        ? photosFromPhotosApi
        : photosFromDetail;

    if (basePhotos && basePhotos.length > 0) {
      const coverPhotoId =
        photosApi?.coverPhotoId ?? tripnote.photos?.coverPhotoId ?? null;

      for (const p of basePhotos) {
        if (coverPhotoId && p.photoId === coverPhotoId) continue;
        const url = pickBestPhotoUrl(p);
        if (url) urls.push(url);
      }
    }

    // 중복 제거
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
    tripTitle || (travelDate ? formatDateLabel(travelDate) : "") || "여행 제목";

  const content =
    detail?.tripnote.content ??
    (error
      ? error
      : "내용이 없습니다.");

  return (
    <section className="relative">
      {/* 배경 */}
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

      {/* 레이아웃 */}
      <div
        className="fixed inset-0 z-[50] flex items-center justify-center"
        role="dialog"
        aria-modal="true"
        aria-label="트립노트 상세보기"
      >
        <div className="relative z-10 flex h-[800px] max-h-[90vh] w-[750px] flex-col rounded-[10px] bg-white p-[40px] shadow-md">
          {/* 좌측 상단: 이전 버튼 */}
          <Link
            href="/tripnotes"
            aria-label="목록으로 이동"
            className="absolute left-[30px] top-[30px] cursor-pointer"
          >
            <Image
              src="/icons/BeforeIcon.svg"
              alt="이전"
              width={28}
              height={28}
            />
          </Link>

          {/* 상단 중앙 타이틀 */}
          <div className="mb-[15px] text-center">
            <p className="text-[32px] font-bold">오늘의 트립노트</p>
          </div>

          {/* 제목 + 날짜 */}
          <div className="mb-[10px] flex items-center gap-[12px]">
            <p className="text-[22px] font-bold">{title}</p>
            {dateText && (
              <span className="text-[22px] font-bold">{dateText}</span>
            )}
          </div>

          {/* 에러 메시지 */}
          {error && (
            <p className="mb-[8px] text-[14px] text-red-500">{error}</p>
          )}

          {/* 이미지 영역 */}
          {hasImages && (
            <div className="mb-[20px] w-full overflow-x-auto [-webkit-overflow-scrolling:touch]">
              <div className="flex w-max gap-[20px] pr-[20px]">
                <div className="aspect-square w-[300px] shrink-0 overflow-hidden rounded-[10px]">
                  {first && (
                    <Image
                      src={first}
                      alt="대표 이미지"
                      width={600}
                      height={600}
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>
                {rest.length > 0 && (
                  <div className="grid grid-flow-col grid-rows-2 gap-[20px]">
                    {rest.map((src, i) => (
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


          {/* 본문 */}
          <div className="mb-[20px] flex-1 overflow-y-auto pr-2">
            <p className="whitespace-pre-line text-[22px]">{content}</p>
          </div>

          {/* 공유 버튼 */}
          <div className="mt-auto flex justify-end">
            <button
              type="button"
              className="flex cursor-pointer items-center gap-[6px]"
              // TODO: onClick={() => kakaoShare(tripId, noteId)}
            >
              <Image
                src="/icons/ShareIcon.svg"
                alt="공유하기"
                width={20}
                height={20}
              />
              <span className="text-[14px] font-medium">공유하기</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
