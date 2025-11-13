import type { Metadata } from "next";
import Header from "@/components/common/Header";

export const metadata: Metadata = {
  title: "트립노트 모아보기",
  description: "여행의 추억을 다시 살펴보세요.",
};

export default function TripnotesLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      {children}
    </>
  );
}
