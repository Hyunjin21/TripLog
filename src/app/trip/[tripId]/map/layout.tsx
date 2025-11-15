import type { Metadata } from "next"; 
import MapHeader from "@/components/map/MapHeader";


export const metadata: Metadata = { 
    title: "지도 | TripLog", 
}; 

export default function LoginLayout({ children }: { children: React.ReactNode }) { 
    return ( 
        <div className="min-h-screen bg-white"> 
            <MapHeader /> 
                {children} 
        </div> 
    ); 
}