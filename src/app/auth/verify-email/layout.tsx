import { Suspense } from "react";

export default function VerifyEmailLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <section className="flex min-h-screen flex-col items-center justify-center p-6">
          <p className="text-lg text-[#323232]">이메일을 확인 중입니다...</p>
        </section>
      }
    >
      {children}
    </Suspense>
  );
}
