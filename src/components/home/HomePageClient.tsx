"use client";

import * as React from "react";
import CreateTrip from "@/components/home/CreateTrip";
import TripCarousel from "@/components/home/TripCarousel";
import { apiGet, apiPost, apiDelete } from "@/lib/apiClient";

type Trip = {
  tripId: string;
  title: string;
  date: string;
  cover: string;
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

type HomePageClientProps = {
  initialMe: Me | null;
  initialTrips: Trip[];
};

export default function HomePageClient({
  initialMe,
  initialTrips,
}: HomePageClientProps) {
  const [trips, setTrips] = React.useState<Trip[]>(initialTrips);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const [me, setMe] = React.useState<Me | null>(initialMe);

  // 닉네임 변경 반영
  React.useEffect(() => {
    if (typeof window === "undefined") return;

    const handler = (e: Event) => {
      const evt = e as CustomEvent<{ nickname?: string }>;
      const nextNickname = evt.detail?.nickname;
      if (!nextNickname) return;

      setMe((prev) => (prev ? { ...prev, nickname: nextNickname } : prev));
    };

    window.addEventListener(
      "app-user-nickname-changed",
      handler as EventListener
    );

    return () => {
      window.removeEventListener(
        "app-user-nickname-changed",
        handler as EventListener
      );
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

  // 여행 목록 불러오기
  const fetchTrips = React.useCallback(async () => {
    if (!me) return; // 비로그인 상태에서는 호출 안 함

    try {
      setLoading(true);
      setError(null);

      const raw = (await apiGet("/api/trips")) as ApiTrip[];

      const mapped: Trip[] = raw.map((t) => {
        const formattedDate = t.travelDate
          ? t.travelDate.replace(/-/g, ".")
          : "";

        return {
          tripId: String(t.tripId),
          title: t.title,
          date: formattedDate,
          cover: "/images/BackgroundImage.jpg",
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

      console.error("[HomePageClient] /api/trips error:", e);
      setError(msg ?? "알 수 없는 오류가 발생했어요.");
    } finally {
      setLoading(false);
    }
  }, [me]);

  React.useEffect(() => {
    if (me && initialTrips.length === 0) {
      fetchTrips();
    }
  }, [me, initialTrips.length, fetchTrips]);

  // 여행 생성
  const handleCreateTrip = React.useCallback(
    async ({ title, date }: { title: string; date: Date }) => {
      if (!me) {
        alert("로그인 후 이용 가능한 기능입니다. 로그인 후 이용해 주세요.");
        return;
      }

      const yyyy = date.getFullYear();
      const mm = String(date.getMonth() + 1).padStart(2, "0");
      const dd = String(date.getDate()).padStart(2, "0");
      const apiDate = `${yyyy}-${mm}-${dd}`;

      try {
        await apiPost("/api/trips", { title, travelDate: apiDate });
        await fetchTrips();
      } catch (e: any) {
        console.error("[HomePageClient] POST /api/trips error:", e);
        const msg = e?.message as string | undefined;

        if (typeof msg === "string" && msg.includes("로그인이 필요합니다")) {
          setMe(null);
          setTrips([]);
          alert("로그인 후 이용 가능한 기능입니다. 로그인 후 다시 이용해 주세요.");
          return;
        }

        alert(msg ?? "여행을 생성하지 못했어요.");
      }
    },
    [fetchTrips, me]
  );

  // 여행 삭제
  const handleDeleteTrip = React.useCallback(
    async (tripId: string) => {
      const confirmDelete = window.confirm("이 여행 일정을 삭제할까요?");
      if (!confirmDelete) return;

      try {
        await apiDelete(`/api/trips/${tripId}`);
        setTrips((prev) => prev.filter((t) => t.tripId !== tripId));
      } catch (e: any) {
        console.error(
          `[HomePageClient] DELETE /api/trips/${tripId} error:`,
          e
        );
        const msg = e?.message as string | undefined;
        alert(msg ?? "여행을 삭제하지 못했어요.");
      }
    },
    []
  );

  return (
    <section className="relative">
      {/* 배경 */}
      <div className="fixed inset-0 -z-10">
        <img
          src="/images/BackgroundImage.jpg"
          alt="홈 배경 이미지"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-black/50" />
      </div>

      {/* 새로운 여행 만들기 */}
      <CreateTrip onCreate={handleCreateTrip} />

      {/* 여행 목록 영역 */}
      <div className="mx-auto w-full px-[50px]">
        {error && (
          <p className="mb-4 pl-[100px] text-sm text-red-300">{error}</p>
        )}

        {me ? (
          <>
            <h2 className="mb-[40px] pl-[100px] text-[32px] font-bold text-white">
              {me.nickname} 님의 여행 일정
            </h2>

            {trips.length > 0 && (
              <TripCarousel trips={trips} onDeleteTrip={handleDeleteTrip} />
            )}

            {trips.length === 0 && !loading && (
              <p className="pl-[100px] text-white/80">
                아직 등록된 여행 일정이 없어요. 첫 여행을 만들어보세요!
              </p>
            )}
          </>
        ) : (
          <p className="pl-[100px] text-white/80">
            로그인 후 나의 여행 일정을 생성해 보세요.
          </p>
        )}
      </div>
    </section>
  );
}
