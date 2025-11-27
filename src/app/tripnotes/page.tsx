import TripNoteCard from "@/components/tripnote/TripNoteCard";
import Image from "next/image";
import Link from "next/link";
import { headers } from "next/headers";

// 타입 정의
type TripnoteCore = {
  noteId: number;
  travelDate: string;
  title?: string;
  content?: string | null;
  trip: {
    tripId: number;
    title: string;
  };
};

type TripnoteItem = {
  tripnote: TripnoteCore;
  coverPhotoUrl?: string | null;
  photoCount: number;
  createdAt: string;
  isShared?: boolean;
  shared?: boolean;
};

type TripnoteListResponse = {
  content: TripnoteItem[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  hasNext: boolean;
};

type SharedTripnoteItem = {
  noteId: number;
  travelDate: string;
  tripId: number;
  tripTitle: string;
  contentPreview: string;
  coverPhotoUrl?: string | null;
  photoCount: number;
  createdAt: string;
  shared: boolean;
};

type SharedTripnoteListResponse = {
  content: SharedTripnoteItem[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  hasNext: boolean;
};

type Me = {
  userId: string | number;
  nickname: string;
};

type PageProps = {
  searchParams: Promise<{
    page?: string;
    tab?: "all" | "shared";
  }>;
};

const PAGE_SIZE = 6;

function formatDateLabel(dateStr?: string) {
  if (!dateStr) return "";
  const [y, m, d] = dateStr.split("-");
  return `${y}.${m}.${d}`;
}

const API_BASE_URL = process.env.BACKEND_BASE_URL;

if (!API_BASE_URL) {
  console.error("[Tripnotes SSR] BACKEND_BASE_URL이 설정되지 않았습니다.");
}

// SSR 유틸
async function ssrGet<T>(
  path: string,
  cookieHeader: string,
  userId?: string | number,
): Promise<T> {
  if (!API_BASE_URL) {
    throw new Error("BACKEND_BASE_URL이 설정되지 않았습니다.");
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
    const msg =
      (data && (data.message || data.error)) || `API 오류: ${res.status}`;
    throw new Error(msg);
  }

  return data as T;
}

async function getInitialMe(cookieHeader: string): Promise<Me | null> {
  if (!API_BASE_URL) {
    console.error("[Tripnotes SSR] BACKEND_BASE_URL이 설정되지 않았습니다.");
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
      // 401/403 → 비로그인
      return null;
    }

    const data = (await res.json()) as any;
    return {
      userId: data.id,
      nickname: data.nickname,
    };
  } catch (e) {
    console.error("[Tripnotes SSR] /api/user error:", e);
    return null;
  }
}

// 트립노트 목록 페이지 (SSR 렌더링)
export default async function TripnotesPage({ searchParams }: PageProps) {
  const search = await searchParams;

  const pageParam = search?.page ?? "0";
  const page = Number.isNaN(Number(pageParam)) ? 0 : Number(pageParam);

  const currentTab: "all" | "shared" =
    search?.tab === "shared" ? "shared" : "all";

  const headersList = await headers();
  const cookieHeader = headersList.get("cookie") ?? "";

  const me = await getInitialMe(cookieHeader);

  if (!me) {
    // 비로그인 상태 안내
    return (
      <section>
        {/* Hero */}
        <div className="relative h-[440px]">
          <img
            src="/images/HeroImage.png"
            className="h-full w-full bg-center object-cover"
          />
          <div className="absolute inset-0 bg-black/50">
            <div className="relative z-10 flex h-full flex-col items-center justify-center">
              <p className="mb-[20px] text-[32px] font-bold text-white">
                트립노트 모아보기
              </p>
              <p className="text-[22px] font-bold text-white">
                여행의 추억을 다시 살펴보세요
              </p>
            </div>
          </div>
        </div>

        <div className="my-[100px]">
          <div className="mx-auto w-[430px] md:w-[900px] lg:w-[1370px]">
            <div className="flex h-[300px] items-center justify-center rounded-[10px] border border-dashed border-[#B0B0B0]">
              <p className="text-[16px] text-[#959595]">
                로그인 후 트립노트를 확인할 수 있습니다.
              </p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  let allData: TripnoteListResponse | null = null;
  let sharedData: SharedTripnoteListResponse | null = null;
  let error: string | null = null;

  // 페이지네이션 쿼리 구성
  try {
    const params = new URLSearchParams();
    params.set("page", String(page));
    params.set("size", String(PAGE_SIZE));
    params.set("sort", "createdAt,DESC");

    if (currentTab === "shared") {
      // 공유된 트립노트 목록 조회
      sharedData = await ssrGet<SharedTripnoteListResponse>(
        `/api/trip-notes/shared?${params.toString()}`,
        cookieHeader,
        me.userId,
      );
    } else {
      // 전체 트립노트 목록 조회
      allData = await ssrGet<TripnoteListResponse>(
        `/api/trip-notes?${params.toString()}`,
        cookieHeader,
        me.userId,
      );
    }
  } catch (e: any) {
    console.error("[Tripnotes SSR] trip-notes error:", e);
    error = e?.message ?? "트립노트를 불러오지 못했습니다.";
  }

  const activeData = currentTab === "shared" ? sharedData : allData;

  const totalPages = activeData?.totalPages ?? 0;
  const hasPrev = page > 0;
  const hasNext = activeData?.hasNext ?? false;

  const makePageHref = (p: number) =>
    `/tripnotes?page=${p}&tab=${currentTab}`;

  // 카드 데이터 매핑 (전체/공유 공통 처리)
  const rawItems = activeData?.content ?? [];

  const cards =
    error || !rawItems
      ? []
      : rawItems.map((item: any) => {
          // 전체 목록 응답 형태
          if ("tripnote" in item) {
            const { tripnote, coverPhotoUrl } = item as TripnoteItem;

            const noteId = String(tripnote.noteId);
            const tripId = String(tripnote.trip.tripId);

            const rawDate = tripnote.travelDate;
            const title =
              tripnote.title && tripnote.title.trim().length > 0
                ? tripnote.title
                : formatDateLabel(rawDate);

            const content = tripnote.content ?? "";

            const isShared = Boolean(
              (item as TripnoteItem).isShared ?? (item as TripnoteItem).shared,
            );

            return {
              tripId,
              noteId,
              title,
              content,
              coverUrl: coverPhotoUrl ?? undefined,
              isShared,
            };
          }

          // 공유된 목록 응답 형태
          const sharedItem = item as SharedTripnoteItem;

          const noteId = String(sharedItem.noteId);
          const tripId = String(sharedItem.tripId);
          const title =
            sharedItem.tripTitle ||
            formatDateLabel(sharedItem.travelDate) ||
            "트립노트";
          const content = sharedItem.contentPreview ?? "";

          return {
            tripId,
            noteId,
            title,
            content,
            coverUrl: sharedItem.coverPhotoUrl ?? undefined,
            isShared: sharedItem.shared === true,
          };
        });

  return (
    <section>
      {/* Hero */}
      <div className="relative h-[440px]">
        <img
          src="/images/HeroImage.png"
          className="h-full w-full bg-center object-cover"
        />
        <div className="absolute inset-0 bg-black/50">
          <div className="relative z-10 flex h-full flex-col items-center justify-center">
            <p className="mb-[20px] text-[32px] font-bold text-white">
              트립노트 모아보기
            </p>
            <p className="text-[22px] font-bold text-white">
              여행의 추억을 다시 살펴보세요
            </p>
          </div>
        </div>
      </div>

      {/* List */}
      <div className="my-[100px]">
        <div className="mx-auto w-[430px] md:w-[900px] lg:w-[1370px]">
          {/* 상단 탭 */}
          <div className="mb-[24px] flex justify-end">
            <div className="inline-flex rounded-[999px] bg-[#F3F3F3] p-[4px]">
              <Link
                href="/tripnotes?page=0&tab=all"
                className={`rounded-[999px] px-4 py-2 text-[14px] font-medium ${
                  currentTab === "all"
                    ? "bg-white text-[#222222] shadow-sm"
                    : "text-[#888888]"
                }`}
              >
                전체
              </Link>
              <Link
                href="/tripnotes?page=0&tab=shared"
                className={`rounded-[999px] px-4 py-2 text-[14px] font-medium ${
                  currentTab === "shared"
                    ? "bg-white text-[#222222] shadow-sm"
                    : "text-[#888888]"
                }`}
              >
                공유됨
              </Link>
            </div>
          </div>

          {/* 에러 메시지 */}
          {error && (
            <div className="mb-6 whitespace-pre-line rounded-[10px] border border-red-2 00 bg-red-50 p-4 text-sm text-red-600">
              {error}
            </div>
          )}

          {/* 데이터 없음 UI */}
          {!error && cards.length === 0 ? (
            <div className="flex h-[300px] items-center justify-center rounded-[10px] border border-dashed border-[#B0B0B0]">
              <p className="text-[16px] text-[#959595]">
                {currentTab === "shared"
                  ? "현재 공유 중인 트립노트가 없습니다."
                  : "아직 작성된 트립노트가 없습니다."}
              </p>
            </div>
          ) : null}

          {!error && cards.length > 0 && (
            <>
              {/* 카드 그리드 */}
              <div className="grid grid-cols-1 gap-[40px] md:grid-cols-2 lg:grid-cols-3">
                {cards.map((n) => (
                  <TripNoteCard
                    key={n.noteId}
                    tripId={n.tripId}
                    noteId={n.noteId}
                    title={n.title}
                    content={n.content}
                    coverUrl={n.coverUrl}
                    isShared={n.isShared}
                  />
                ))}
              </div>

              {/* 페이지네이션 */}
              {totalPages > 1 && (
                <div className="mt-[40px] flex justify-center">
                  <div className="flex items-center gap-2">
                    {/* 이전 */}
                    {hasPrev ? (
                      <Link
                        href={makePageHref(page - 1)}
                        className="flex h-9 items-center rounded-[999px] border border-[#D0D0D0] px-3 text-[14px] text-[#555555]"
                      >
                        이전
                      </Link>
                    ) : (
                      <span className="flex h-9 items-center rounded-[999px] border border-[#D0D0D0] px-3 text-[14px] text-[#AAAAAA]">
                        이전
                      </span>
                    )}

                    {/* 페이지 번호들 */}
                    <div className="flex items-center gap-1">
                      {Array.from({ length: totalPages }).map((_, idx) => {
                        const isActive = idx === page;
                        const href = makePageHref(idx);
                        return (
                          <Link
                            key={idx}
                            href={href}
                            className={`flex h-9 w-9 items-center justify-center rounded-[999px] text-[14px] ${
                              isActive
                                ? "bg-primary text-white"
                                : "border border-[#D0D0D0] bg-white text-[#555555]"
                            }`}
                          >
                            {idx + 1}
                          </Link>
                        );
                      })}
                    </div>

                    {/* 다음 */}
                    {hasNext ? (
                      <Link
                        href={makePageHref(page + 1)}
                        className="flex h-9 items-center rounded-[999px] border border-[#D0D0D0] px-3 text-[14px] text-[#555555]"
                      >
                        다음
                      </Link>
                    ) : (
                      <span className="flex h-9 items-center rounded-[999px] border border-[#D0D0D0] px-3 text-[14px] text-[#AAAAAA]">
                        다음
                      </span>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
