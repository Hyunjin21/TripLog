import Link from 'next/link';

export default function AuthHeader() {
    return (
        <header className="sticky top-0 z-50 flex justify-start px-13 py-6"> 
            <Link href={"/"} className="text-2xl font-bold text-[#008CFF] hover:opacity-80">
                TripLog
            </Link>
        </header>
    );
}