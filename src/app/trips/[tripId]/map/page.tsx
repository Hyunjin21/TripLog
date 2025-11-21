// import MapShell from "./_components/MapShell";

// export default async function TripMapPage({
//   params,
// }: {
//   params: Promise<{ tripId: string }>;
// }) {
//   const { tripId } = await params;

//   // 🚀 실제 API 호출
//   const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/trips/${tripId}`, {
//     method: "GET",
//     cache: "no-store",
//     credentials: "include",
//   });

//   if (!res.ok) {
//     // 여행 존재 X → 오류 처리
//     throw new Error("여행 정보를 불러오지 못했습니다.");
//   }

//   const trip = await res.json(); 
//   // trip.tripId, trip.title, trip.date

//   return (
//     <MapShell
//       tripId={trip.tripId}
//       tripTitle={trip.title}
//       date={trip.date}
//     />
//   );
// }


import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import MapShell from "./_components/MapShell";

export default async function TripMapPage({
  params,
}: {
  params: Promise<{ tripId: string }>;
}) {
  const { tripId } = await params;

  // ⭐ cookies()도 await 해야 함
  const cookieStore = await cookies();
  const cookieHeader = cookieStore.toString();

  const res = await fetch(
    `${process.env.BACKEND_BASE_URL}/api/trips/${tripId}`,
    {
      method: "GET",
      cache: "no-store",
      headers: {
        cookie: cookieHeader, // 백엔드로 쿠키 전달
      },
    }
  );

  if (res.status === 404) {
    notFound();
  }

  if (!res.ok) {
    const txt = await res.text();
    console.error("[TripMapPage] trip fetch failed:", res.status, txt);
    throw new Error("여행 정보를 불러오지 못했습니다.");
  }

  const trip = (await res.json()) as {
    tripId: number;
    title: string;
    date: string;
  };

  return (
    <MapShell
      tripId={String(trip.tripId)}
      tripTitle={trip.title}
      date={trip.date}
    />
  );
}
