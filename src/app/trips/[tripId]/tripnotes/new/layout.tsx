import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "오늘의 트립노트 만들기 | TripLog",
  description: "여행의 추억을 기록해보세요.",
  robots: { index: false, follow: false }, // 색인 제외
};

export default function TripnoteNewLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gray-50">
      {children}
    </div>
  );
}
