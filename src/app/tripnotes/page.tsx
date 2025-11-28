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

  // 비로그인 상태
  if (!me) {
    return (
      <section className="relative min-h-screen bg-gray-50 pb-20">
        {/* Hero */}
        <div className="relative h-[300px] md:h-[400px]">
          <Image
            src="/images/HeroImage.png"
            alt="Hero"
            fill
            className="object-cover"
          />
          <div className="absolute inset-0 bg-black/40" />
          <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center text-white">
            <h1 className="mb-2 text-2xl font-bold md:text-4xl">
              트립노트 모아보기
            </h1>
            <p className="text-sm font-medium opacity-90 md:text-xl">
              여행의 추억을 다시 살펴보세요
            </p>
          </div>
        </div>

        {/* 로그인  */}
        <div className="relative z-10 mx-auto -mt-10 max-w-3xl px-4 md:-mt-20">
          <div className="rounded-[20px] bg-[#FFFFFF] p-12 text-center shadow-xl ring-1 ring-black/5">
            <h3 className="mb-3 text-xl font-bold text-[#323232]">
              로그인이 필요합니다
            </h3>
            <p className="mb-8 text-sm text-[#646464]">
              로그인 후 나만의 여행 기록을 확인해보세요.
            </p>
            <Link
              href="/auth/login"
              className="inline-block rounded-[10px] bg-[#008CFF] px-8 py-3 font-bold text-[#FFFFFF] shadow-md transition-colors hover:bg-[#008CFF]/90"
            >
              로그인 하러 가기
            </Link>
          </div>
        </div>
      </section>
    );
  }

  // 데이터 조회 
  let allData: TripnoteListResponse | null = null;
  let sharedData: SharedTripnoteListResponse | null = null;
  let error: string | null = null;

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

  const rawItems = activeData?.content ?? [];

  // 카드 데이터 매핑 (전체/공유 공통 처리)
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
              (item as TripnoteItem).isShared ??
                (item as TripnoteItem).shared,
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
    <section className="relative min-h-screen bg-gray-50 pb-20">
      {/* Hero */}
      <div className="relative h-[280px] md:h-[400px]">
        <Image
          src="/images/HeroImage.png"
          alt="Hero"
          fill
          className="object-cover"
        />
        <div className="absolute inset-0 bg-black/40" />
        <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center text-white">
          <h1 className="mb-2 text-2xl font-bold drop-shadow-md md:text-4xl">
            트립노트 모아보기
          </h1>
          <p className="text-sm font-medium opacity-90 md:text-xl">
            소중한 순간들을 갤러리처럼 감상하세요
          </p>
        </div>
      </div>

      {/* 메인 컨테이너 */}
      <div className="relative z-10 mx-auto -mt-10 max-w-[1280px] px-4 md:-mt-20">
        <div className="min-h-[500px] rounded-[20px] bg-[#FFFFFF] p-6 shadow-xl ring-1 ring-black/5 md:p-10">
          {/* 상단 탭 + 제목 */}
          <div className="mb-8 flex items-center justify-between border-b border-[#E5E5E5] pb-4">
            <h2 className="text-xl font-bold text-[#323232]">
              {currentTab === "shared" ? "공유된 기록" : "모든 기록"}
            </h2>
            <div className="flex rounded-lg bg-[#E5E5E5] p-1">
              <Link
                href="/tripnotes?page=0&tab=all"
                scroll={false}
                className={`rounded-md px-4 py-2 text-sm font-medium transition-all ${
                  currentTab === "all"
                    ? "bg-[#FFFFFF] text-[#323232] shadow-sm"
                    : "text-[#959595] hover:text-[#646464]"
                }`}
              >
                전체
              </Link>
              <Link
                href="/tripnotes?page=0&tab=shared"
                scroll={false}
                className={`rounded-md px-4 py-2 text-sm font-medium transition-all ${
                  currentTab === "shared"
                    ? "bg-[#008CFF] text-[#FFFFFF] shadow-sm"
                    : "text-[#959595] hover:text-[#646464]"
                }`}
              >
                공유됨
              </Link>
            </div>
          </div>

          {/* 에러 메시지 */}
          {error && (
            <div className="mb-8 rounded-[10px] border border-red-200 bg-red-50 p-4 text-center text-sm text-red-500">
              {error}
            </div>
          )}

          {/* 데이터 없음 UI */}
          {!error && cards.length === 0 && (
            <div className="flex flex-col items-center justify-center rounded-[16px] border border-dashed border-[#E5E5E5] bg-[#F9FAFB] py-16 text-center text-[#959595]">
              <p className="text-lg font-medium text-[#646464]">
                {currentTab === "shared"
                  ? "공유된 트립노트가 없습니다."
                  : "아직 작성된 트립노트가 없습니다."}
              </p>
              {currentTab !== "shared" && (
                <p className="mt-2 text-sm">
                  첫 번째 여행기를 TripLog에 남겨보세요.
                </p>
              )}
            </div>
          )}

          {/* 카드 리스트 */}
          {!error && cards.length > 0 && (
            <>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:gap-8">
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
                <div className="mt-12 flex items-center justify-center gap-2">
                  {/* 이전 */}
                  <Link
                    href={hasPrev ? makePageHref(page - 1) : "#"}
                    className={`flex h-10 items-center justify-center rounded-full px-4 text-sm font-medium transition-all ${
                      hasPrev
                        ? "border border-[#E5E5E5] bg-[#FFFFFF] text-[#646464] hover:bg-[#E5E5E5]/50"
                        : "cursor-default bg-[#E5E5E5] text-[#959595]"
                    }`}
                    aria-disabled={!hasPrev}
                  >
                    이전
                  </Link>

                  {/* 페이지 번호 */}
                  <div className="mx-2 flex gap-1">
                    {Array.from({ length: totalPages }).map((_, idx) => {
                      const isActive = idx === page;
                      return (
                        <Link
                          key={idx}
                          href={makePageHref(idx)}
                          className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold transition-all ${
                            isActive
                              ? "scale-105 bg-[#008CFF] text-[#FFFFFF] shadow-md"
                              : "text-[#646464] hover:bg-[#E5E5E5]"
                          }`}
                        >
                          {idx + 1}
                        </Link>
                      );
                    })}
                  </div>

                  {/* 다음 */}
                  <Link
                    href={hasNext ? makePageHref(page + 1) : "#"}
                    className={`flex h-10 items-center justify-center rounded-full px-4 text-sm font-medium transition-all ${
                      hasNext
                        ? "border border-[#E5E5E5] bg-[#FFFFFF] text-[#646464] hover:bg-[#E5E5E5]/50"
                        : "cursor-default bg-[#E5E5E5] text-[#959595]"
                    }`}
                    aria-disabled={!hasNext}
                  >
                    다음
                  </Link>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
