// scheduleApi.ts
import type { Place } from "@/app/trips/_types/place";

const BASE = "/api/trips";

export async function getTodaySchedules(
  tripId: number,
  date: string
) {
  const res = await fetch(
    `${BASE}/${tripId}/schedules?date=${date}&status=BEFORE_VISIT`,
    { method: "GET" }
  );

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    console.error("[schedules fetch error]", body);
    throw new Error("일정 목록 조회 실패");
  }

  return res.json();
}

// 🔹 오늘의 일정 생성 (위시리스트 선택된 장소들로)
export async function createTodaySchedulesFromPlaces(
  tripId: number,
  date: string,
  places: { id: string }[]
) {
  const placeIds = places.map((p) => p.id);

  const res = await fetch(`/api/trips/${tripId}/schedules/batch`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      date,
      placeIds,
    }),
  });

  if (!res.ok) {
    console.error("[schedules create error]", await res.text());
    throw new Error("오늘의 일정 생성 실패");
  }

    return res.json().catch(() => null);
}