import { Suspense } from "react";
import type { Metadata } from "next";
import AuthHeader from "@/components/auth/AuthHeader";

export const metadata: Metadata = {
  title: "이메일 인증 | TripLog",
};

export default function VerifyEmailLayout({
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
            <section className="flex min-h-[60vh] flex-col items-center justify-center">
              <p className="text-lg text-[#323232]">이메일을 확인 중입니다...</p>
            </section>
          }
        >
          {children}
        </Suspense>
      </main>
    </div>
  );
}
