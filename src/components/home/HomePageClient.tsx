"use client";

import * as React from "react";
import CreateTrip from "@/components/home/CreateTrip";
import TripCarousel from "@/components/home/TripCarousel";
import { apiGet, apiPost, apiDelete } from "@/lib/apiClient";
import AlertModal from "@/components/common/AlertModal";

type Trip = {
  tripId: string;
  title: string;
  date: string;
  cover?: string | null;
};

type Me = {
  userId: string | number;
  nickname: string;
};

type ApiTrip = {
  tripId: string | number;
  userId: string | number;
  title: string;
  travelDate: string;
  createdAt: string;
};

type TripnoteCore = {
  noteId: number;
  travelDate: string;
  title?: string;
  trip: {
    tripId: number;
    title: string;
  };
};

type TripnoteItem = {
  tripnote: TripnoteCore;
  createdAt: string;
};

type TripnoteListResponse = {
  content: TripnoteItem[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  hasNext: boolean;
};

type TripnotePhoto = {
  photoId: number;
  originalUrl: string;
  coverUrl1200: string;
  thumbUrl320: string;
  detailUrl1024: string;
  createdAt: string;
  cover: boolean;
};

type TripnotePhotosResponse = {
  noteId: number;
  coverPhotoId: number;
  photos: TripnotePhoto[];
};

type HomePageClientProps = {
  initialMe: Me | null;
  initialTrips: Trip[]; 
};

// Alert 상태 타입
type AlertState = {
  open: boolean;
  type: "alert" | "confirm";
  title: string;
  desc: string;
  onConfirm?: () => void;
};

export default function HomePageClient({
  initialMe,
  initialTrips,
}: HomePageClientProps) {
  const [trips, setTrips] = React.useState<Trip[]>(initialTrips);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const [me, setMe] = React.useState<Me | null>(initialMe);
  const [highlightTripId, setHighlightTripId] = React.useState<string | null>(null);

  // 공통 알림/확인 모달 상태
  const [alertState, setAlertState] = React.useState<AlertState>({
    open: false,
    type: "alert",
    title: "",
    desc: "",
  });

  const showAlert = (title: string, desc: string) => {
    setAlertState({
      open: true,
      type: "alert",
      title,
      desc,
    });
  };

  const showConfirm = (title: string, desc: string, onConfirm: () => void) => {
    setAlertState({
      open: true,
      type: "confirm",
      title,
      desc,
      onConfirm,
    });
  };

  const closeAlert = () => {
    setAlertState((prev) => ({
      ...prev,
      open: false,
      onConfirm: undefined,
    }));
  };

  // 닉네임 변경 반영
  React.useEffect(() => {
    if (typeof window === "undefined") return;

    const handler = (e: Event) => {
      const evt = e as CustomEvent<{ nickname?: string }>;
      const nextNickname = evt.detail?.nickname;
      if (!nextNickname) return;

      setMe((prev) => (prev ? { ...prev, nickname: nextNickname } : prev));
    };

    window.addEventListener("app-user-nickname-changed", handler as EventListener);

    return () => {
      window.removeEventListener("app-user-nickname-changed", handler as EventListener);
    };
  }, []);

  // 로그아웃 즉시 초기화
  React.useEffect(() => {
    function handleAppLogout() {
      setMe(null);
      setTrips([]);
      setError(null);
      setLoading(false);
    }

    if (typeof window !== "undefined") {
      window.addEventListener("app-logout", handleAppLogout);
      return () => window.removeEventListener("app-logout", handleAppLogout);
    }
  }, []);

  // 여행 목록 불러오기 + 트립노트 대표 이미지 계산
  const fetchTrips = React.useCallback(async () => {
    if (!me) return; // 비로그인 상태에서는 호출 안 함

    try {
      setLoading(true);
      setError(null);

      // 여행 목록
      const rawTrips = (await apiGet("/api/trips")) as ApiTrip[];

      // 트립노트 목록 (최대 100개 정도만 사용)
      const params = new URLSearchParams();
      params.set("page", "0");
      params.set("size", "100");
      params.set("sort", "createdAt,DESC");

      const noteRes = (await apiGet(
        `/api/trip-notes?${params.toString()}`,
      )) as TripnoteListResponse;

      // tripId -> 대표 noteId 매핑
      const noteIdByTripId = new Map<string, number>();

      for (const item of noteRes.content) {
        const tripId = String(item.tripnote.trip.tripId);
        const noteId = item.tripnote.noteId;
        if (!noteIdByTripId.has(tripId)) {
          noteIdByTripId.set(tripId, noteId);
        }
      }

      // tripId에 대해 cover 가져오기
      const coverByTripId = new Map<string, string>();

      const entries = Array.from(noteIdByTripId.entries());
      await Promise.all(
        entries.map(async ([tripId, noteId]) => {
          try {
            const photosRes = (await apiGet(
              `/api/trip-notes/${noteId}/photos`,
            )) as TripnotePhotosResponse;

            if (!photosRes.photos || photosRes.photos.length === 0) return;

            const coverPhoto =
              photosRes.photos.find((p) => p.cover) ?? photosRes.photos[0];

            const url =
              coverPhoto.thumbUrl320 ||
              coverPhoto.coverUrl1200 ||
              coverPhoto.detailUrl1024 ||
              coverPhoto.originalUrl;

            if (url) {
              coverByTripId.set(tripId, url);
            }
          } catch (err) {
            console.error(
              `[HomePageClient] GET /api/trip-notes/${noteId}/photos error:`,
              err,
            );
          }
        }),
      );

      // Trip 배열 cover
      const mapped: Trip[] = rawTrips.map((t) => {
        const formattedDate = t.travelDate ? t.travelDate.replace(/-/g, ".") : "";
        const tripId = String(t.tripId);
        const cover = coverByTripId.get(tripId) ?? null;

        return {
          tripId,
          title: t.title,
          date: formattedDate,
          cover,
        };
      });

      setTrips(mapped);
    } catch (e: any) {
      const msg = e?.message as string | undefined;

      // 세션 만료/로그아웃 상태
      if (typeof msg === "string" && msg.includes("로그인이 필요합니다")) {
        setMe(null);
        setTrips([]);
        setError(null);
        setLoading(false);
        return;
      }

      console.error("[HomePageClient] /api/trips or /api/trip-notes error:", e);
      setError(msg ?? "알 수 없는 오류가 발생했어요.");
    } finally {
      setLoading(false);
    }
  }, [me]);

  // 로그인 상태라면 항상 서버 기준 최신 trips를 한 번은 가져오도록 변경
  React.useEffect(() => {
    // 비로그인이면 SSR에서 내려준 값만 사용
    if (!me) {
      setTrips(initialTrips);
      return;
    }

    // 로그인 + SSR에서 아무 트립도 못 받아온 경우에만 서버에서 다시 가져오기
    if (initialTrips.length === 0) {
      fetchTrips();
    } else {
      setTrips(initialTrips);
    }
  }, [me, initialTrips, fetchTrips]);


  // 여행 생성
  const handleCreateTrip = React.useCallback(
    async ({ title, date }: { title: string; date: Date }) => {
      if (!me) {
        showAlert(
          "로그인 필요",
          "로그인 후 이용 가능한 기능입니다.\n로그인 후 이용해 주세요.",
        );
        return;
      }

      const yyyy = date.getFullYear();
      const mm = String(date.getMonth() + 1).padStart(2, "0");
      const dd = String(date.getDate()).padStart(2, "0");
      const apiDate = `${yyyy}-${mm}-${dd}`;

      try {
        const res = await apiPost("/api/trips", {
          title,
          travelDate: apiDate,
        });
        await fetchTrips();

        if (res && (res.tripId || res.id)) {
          setHighlightTripId(String(res.tripId || res.id));
          setTimeout(() => setHighlightTripId(null), 3000);
        }
      } catch (e: any) {
        console.error("[HomePageClient] POST /api/trips error:", e);
        const msg = e?.message as string | undefined;

        if (typeof msg === "string" && msg.includes("로그인이 필요합니다")) {
          setMe(null);
          setTrips([]);
          showAlert(
            "로그인 필요",
            "로그인 후 이용 가능한 기능입니다.\n로그인 후 다시 이용해 주세요.",
          );
          return;
        }

        showAlert("여행 생성 실패", msg ?? "여행을 생성하지 못했어요.");
      }
    },
    [fetchTrips, me],
  );

  // 여행 삭제
  const handleDeleteTrip = React.useCallback((tripId: string) => {
    showConfirm("여행 삭제", "이 여행 일정을 삭제할까요?", async () => {
      try {
        await apiDelete(`/api/trips/${tripId}`);
        setTrips((prev) => prev.filter((t) => t.tripId !== tripId));
        showAlert("삭제 완료", "여행 일정이 삭제되었습니다.");
      } catch (e: any) {
        console.error(
          `[HomePageClient] DELETE /api/trips/${tripId} error:`,
          e,
        );
        const msg = e?.message as string | undefined;
        showAlert(
          "삭제 실패",
          msg ?? "여행을 삭제하지 못했어요. 잠시 후 다시 시도해 주세요.",
        );
      }
    });
  }, []);

  return (
    <>
      <section className="relative min-h-screen pb-20">
        {/* 배경 */}
        <div className="fixed inset-0 -z-10">
          <img
            src="/images/BackgroundImage.jpg"
            alt="홈 배경 이미지"
            className="h-full w-full object-cover object-top"
          />
          {/* 오버레이 */}
          <div className="absolute inset-0 bg-black/60" />
        </div>

        {/* 새로운 여행 만들기 */}
        <CreateTrip onCreate={handleCreateTrip} />

        {/* 여행 목록 영역 */}
        <div className="mx-auto w-full px-4 md:px-[120px]">
          {error && (
            <div className="mb-6 rounded-[10px] border border-red-500/20 bg-red-500/10 p-4 text-center text-sm text-red-200">
              {error}
            </div>
          )}

          {me ? (
            <div className="animate-fade-in-up">
              <h2 className="mb-[24px] border-l-4 border-[#008CFF] pl-2 text-[24px] font-bold text-white">
                &nbsp;{me.nickname}님의 여행 일정
              </h2>

              {trips.length > 0 ? (
                <TripCarousel
                  trips={trips}
                  onDeleteTrip={handleDeleteTrip}
                  highlightId={highlightTripId}
                />
              ) : (
                !loading && (
                  <div className="flex h-[200px] w-full items-center justify-center rounded-[12px] border border-white/20 bg-white/5 backdrop-blur-sm">
                    <p className="text-white/80">
                      아직 등록된 여행 일정이 없어요. 위에서 첫 여행을 만들어보세요!
                    </p>
                  </div>
                )
              )}
            </div>
          ) : (
            <div className="mt-10 text-center">
              <p className="text-lg text-white/80">
                로그인 후 나의 여행 일정을 관리해보세요.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* 공통 알림/확인 모달 */}
      <AlertModal
        open={alertState.open}
        type={alertState.type}
        title={alertState.title}
        description={alertState.desc}
        onClose={closeAlert}
        onConfirm={alertState.onConfirm}
      />
    </>
  );
}
