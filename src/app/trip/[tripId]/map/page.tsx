// // src/app/map/page.tsx
// import MapShell from "./_components/MapShell"; // ✅ 중괄호 ❌

// export default function MapPage() {
//   return <MapShell />;
// }



// // export default function MapPage() {
// //   return <div>MAP PAGE OK</div>;
// // }

// import MapShell from "./_components/MapShell";

// export default async function MapPage({ params }: { params: { tripId: string } }) {
//   const { tripId } = params;

//   // ✅ 실제 API나 DB에서 일정 정보 가져오기
//   const trip = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/api/trip/${tripId}`).then(r => r.json());

//   return (
//     <MapShell
//       tripId={trip.id}
//       tripTitle={trip.title}
//       date={trip.date}
//     />
//   );
// }

import MapShell from "./_components/MapShell";

export default async function TripMapPage({
  params,
}: {
  params: Promise<{ tripId: string }>;
}) {
  const { tripId } = await params; // ✅ 반드시 await

  // 임시 데이터(실제에선 API에서 가져오세요)
  const trip = { id: tripId, title: "강남 여행", date: "2025-12-23" };

  return (
    <MapShell
      tripId={trip.id}
      tripTitle={trip.title}
      date={trip.date}
    />
  );
}