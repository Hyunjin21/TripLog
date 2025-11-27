import type { Metadata } from "next";
import { Suspense } from "react";
import AuthHeader from "@/components/auth/AuthHeader";

export const metadata: Metadata = {
  title: "비밀번호 재설정 | TripLog",
};

export default function PasswordResetLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-white">
      <AuthHeader />
      <main className="mx-auto w-full max-w-md p-6">
        <Suspense
          fallback={
            <p className="py-10 text-center text-sm text-[#646464]">
              비밀번호 재설정 페이지를 불러오는 중입니다...
            </p>
          }
        >
          {children}
        </Suspense>
      </main>
    </div>
  );
}
