import type { Metadata } from "next";
import Header from "@/components/common/Header";

export const metadata: Metadata = {
  title: "오늘의 트립노트 생성하기",
  description: "여행의 추억을 기록해보세요.",
  robots: { index: false, follow: false }, // 색인 제외
};

export default function TripnoteNewLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Header />
      {children}
    </>
  );
}
