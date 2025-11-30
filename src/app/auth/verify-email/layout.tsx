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
      <div className="w-full max-w-md py-0 sm:py-6 mx-auto">
        <Suspense fallback={<p className="py-10 text-[#646464] text-center">확인 중...</p>}>
          {children}
        </Suspense>
      </div>
    </div>
  );
}
