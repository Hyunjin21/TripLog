import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "트립노트 모아보기 | TripLog",
  description: "여행의 추억을 다시 살펴보세요.",
};

export default function TripnotesLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-50">
      {children}
    </div>
  );
}
