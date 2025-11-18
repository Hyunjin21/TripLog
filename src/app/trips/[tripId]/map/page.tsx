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