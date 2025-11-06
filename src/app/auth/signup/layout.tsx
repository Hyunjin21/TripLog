import type { Metadata } from "next"; 
import AuthHeader from "@/components/auth/AuthHeader";

export const metadata: Metadata = { 
    title: "회원가입 | TripLog", 
}; 

export default function SignupLayout({ children }: { children: React.ReactNode }) { 
    return ( 
        <div className="min-h-screen bg-white"> 
            <AuthHeader /> 
            <main className="mx-auto w-full max-w-md p-6"> 
                {children} 
            </main> 
        </div> 
    ); 
}