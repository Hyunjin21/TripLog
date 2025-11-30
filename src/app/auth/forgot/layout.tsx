import type { Metadata } from "next"; 
import AuthHeader from "@/components/auth/AuthHeader";

export const metadata: Metadata = { 
    title: "비밀번호 찾기 | TripLog" 
}; 

export default function ForgotLayout({ children }: { children: React.ReactNode }) { 
  return ( 
    <div className="min-h-screen bg-white">
        <AuthHeader />
      <div className="w-full max-w-md py-0 sm:py-6 mx-auto">
        {children}
      </div>
    </div>
  ); 
}