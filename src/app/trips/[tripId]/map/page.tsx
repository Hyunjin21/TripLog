

// import { cookies } from "next/headers";
// import { notFound } from "next/navigation";
// import MapShell from "./_components/MapShell";

// export default async function TripMapPage({
//   params,
// }: {
//   params: Promise<{ tripId: string }>;
// }) {
//   const { tripId } = await params;

//   // ⭐ cookies()도 await 해야 함
//   const cookieStore = await cookies();
//   const cookieHeader = cookieStore.toString();

//   const res = await fetch(
//     `${process.env.BACKEND_BASE_URL}/api/trips/${tripId}`,
//     {
//       method: "GET",
//       cache: "no-store",
//       headers: {
//         cookie: cookieHeader, // 백엔드로 쿠키 전달
//       },
//     }
//   );

//   if (res.status === 404) {
//     notFound();
//   }

//   if (!res.ok) {
//     const txt = await res.text();
//     console.error("[TripMapPage] trip fetch failed:", res.status, txt);
//     throw new Error("여행 정보를 불러오지 못했습니다.");
//   }

//   const trip = (await res.json()) as {
//     tripId: number;
//     title: string;
//     date: string;
//   };

//   return (
//     <MapShell
//       tripId={String(trip.tripId)}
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
    travelDate: string;   // 🔁 date → travelDate
  };

  return (
    <MapShell
      tripId={String(trip.tripId)}
      tripTitle={trip.title}
      travelDate={trip.travelDate}   // 🔁 prop 이름도 travelDate
    />
  );
}
