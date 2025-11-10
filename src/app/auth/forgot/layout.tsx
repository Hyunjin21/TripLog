import type { Metadata } from "next"; 
import AuthHeader from "@/components/auth/AuthHeader";

export const metadata: Metadata = { 
    title: "비밀번호 찾기 | TripLog", 
}; 

export default function ForgotLayout({ children }: { children: React.ReactNode }) { 
    return ( 
        <div className="min-h-screen bg-white"> 
            <AuthHeader /> 
            <main className="mx-auto w-full max-w-md p-6"> 
                {children} 
            </main> 
        </div> 
    ); 
}