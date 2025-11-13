import type { Metadata } from "next"; 
import AuthHeader from "@/components/auth/AuthHeader";

export const metadata: Metadata = { 
    title: "지도 | TripLog", 
}; 

export default function LoginLayout({ children }: { children: React.ReactNode }) { 
    return ( 
        <div className="min-h-screen bg-white"> 
            <AuthHeader /> 
                {children} 
        </div> 
    ); 
}