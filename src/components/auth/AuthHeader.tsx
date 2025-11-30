import Link from "next/link";
import Image from "next/image";

export default function AuthHeader() {
  return (
    <header className="relative sm:sticky top-0 z-[100] w-full bg-white">
      <div className="px-6 md:px-[120px] flex h-[80px] items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <Image
            src="/images/LogoImage.png" 
            alt="TripLog Logo"
            width={120}
            height={36}
            priority
            className="drop-shadow-md"
          />
        </Link>
      </div>
    </header>
  );
}
