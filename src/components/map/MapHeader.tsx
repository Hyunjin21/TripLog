"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import AccountSettingsModal from "@/components/common/AccountSettingsModal";

export default function MapHeader() {
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [settingsOpen, setSettingsOpen] = React.useState(false);
  const btnRef = React.useRef<HTMLButtonElement | null>(null);
  const menuRef = React.useRef<HTMLDivElement | null>(null);

  // 바깥 클릭 시 닫기
  React.useEffect(() => {
    function onDown(e: MouseEvent) {
      const t = e.target as Node;
      if (
        menuOpen &&
        !menuRef.current?.contains(t) &&
        !btnRef.current?.contains(t)
      ) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [menuOpen]);

  return (
    <>
      <header className="fixed top-0 z-[100] flex h-[80px] w-full">
        <div className="mx-[100px] flex w-full items-center justify-between">
          <Link href="/">
            <div className="h-[60px] w-[180px] bg-neutral-200" />
          </Link>

          <div className="relative">
            <div className="flex items-center gap-[20px]">
              <span className="text-[22px] font-bold text-black">구름이 님</span>
              <button
                ref={btnRef}
                onClick={() => setMenuOpen((v) => !v)}
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                className="cursor-pointer"
              >
                <Image
                  src="/icons/MenuIcon_black.svg"
                  alt="메뉴아이콘"
                  width={30}
                  height={30}
                />
              </button>
            </div>

            {menuOpen && (
              <div
                ref={menuRef}
                className="fixed right-[100px] top-[75px] z-[200] w-[400px] rounded-[10px] border border-white/20 bg-white p-[40px] shadow-xl backdrop-blur"
              >
                <div className="mb-4 flex items-start gap-[20px] border-b border-[#959595] pb-[20px]">
                  <div className="h-[100px] w-[100px] rounded-full">
                    <img src="/images/AvatarImage.png" />
                  </div>
                  <div className="flex flex-col gap-[10px]">
                    <p className="text-[22px] font-bold">구름이</p>
                    <p className="text-[16px] text-[#646464]">
                      goorm@gmail.com
                    </p>
                  </div>
                </div>

                <nav className="flex flex-col gap-[20px] text-[18px] font-bold">
                  <Link
                    href="/trips"
                    className="px-[20px] cursor-pointer"
                    onClick={() => setMenuOpen(false)}
                  >
                    여행 일정
                  </Link>
                  <Link
                    href="/tripnotes"
                    className="px-[20px] cursor-pointer"
                    onClick={() => setMenuOpen(false)}
                  >
                    트립노트 모아보기
                  </Link>
                  <button
                    className="px-[20px] cursor-pointer text-left"
                    onClick={() => {
                      setMenuOpen(false);
                      setSettingsOpen(true);
                    }}
                  >
                    계정 설정
                  </button>
                </nav>

                <div className="mt-[20px] border-t border-[#959595] pt-[20px]">
                  <button
                    className="w-full px-[20px] text-right text-[14px] text-[#646464]"
                    onClick={() => alert("로그아웃(미구현)")}
                  >
                    로그아웃
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* 계정 설정 */}
      <AccountSettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </>
  );
}

