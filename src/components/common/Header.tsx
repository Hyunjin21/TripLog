import Link from "next/link";
import Image from "next/image";

export default function Header() {
  return (
    <header className="fixed top-0 z-[100] w-full h-[80px] flex">
      <div className="flex justify-between items-center mx-[100px] w-full">
        <Link href="/">
          <div className="w-[180px] h-[60px] bg-neutral-200">
          </div>
        </Link>
        <div className="flex items-center gap-[20px]">
          <span className="text-white font-bold text-[22px]">구름이 님</span>
          <button>
            <Image src="/icons/MenuIcon.svg" alt="메뉴아이콘" width={30} height={30} />
          </button>
        </div>
      </div>
    </header>
  );
}
