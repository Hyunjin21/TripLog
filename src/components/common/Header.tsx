"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import AccountSettingsModal from "@/components/common/AccountSettingsModal";
import { apiPost } from "@/lib/apiClient";

type User = {
  id: number;
  email: string;
  nickname: string;
  provider: string;
  emailVerified: boolean;
  createdAt: string;
};

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();

  const isAuthRoute =
    pathname?.startsWith("/auth/login") ||
    pathname?.startsWith("/auth/signup") ||
    pathname?.startsWith("/auth/forgot") ||
    pathname?.startsWith("/auth/verify-email") ||
    pathname?.startsWith("/password/reset");

  const isMapRoute = /^\/trips\/[^/]+\/map$/.test(pathname ?? "");

  // 모든 Hook은 여기에서 한 번씩 호출
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [settingsOpen, setSettingsOpen] = React.useState(false);
  const btnRef = React.useRef<HTMLButtonElement | null>(null);
  const menuRef = React.useRef<HTMLDivElement | null>(null);

  const [user, setUser] = React.useState<User | null>(null);
  const [checkingUser, setCheckingUser] = React.useState(true);

  // 전역 로그아웃 / 회원탈퇴 이벤트 처리
  React.useEffect(() => {
    function handleAppLogout() {
      setUser(null);
      setMenuOpen(false);
      setCheckingUser(false);
    }

    if (typeof window === "undefined") return;

    window.addEventListener("app-logout", handleAppLogout);
    return () => {
      window.removeEventListener("app-logout", handleAppLogout);
    };
  }, []);

  // 바깥 클릭 시 메뉴 닫기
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

  // 로그인 상태 조회
  React.useEffect(() => {
    if (isAuthRoute) {
      setUser(null);
      setCheckingUser(false);
      return;
    }

    // isLoggedIn 쿠키 없으면 비로그인
    if (typeof document !== "undefined") {
      const hasLoginHint = document.cookie
        .split(";")
        .some((c) => c.trim().startsWith("isLoggedIn=true"));

      if (!hasLoginHint) {
        setUser(null);
        setCheckingUser(false);
        return;
      }
    }

    let cancelled = false;
    setCheckingUser(true);

    (async () => {
      try {
        const res = await fetch("/api/user", {
          method: "GET",
          cache: "no-store",
          credentials: "include",
        });

        if (cancelled) return;

        // 세션 만료 / 비로그인
        if (res.status === 401) {
          if (typeof document !== "undefined") {
            document.cookie = "isLoggedIn=; path=/; max-age=0";
          }
          setUser(null);
          setCheckingUser(false);
          return;
        }

        if (!res.ok) {
          throw new Error(
            `내 정보를 불러오지 못했어요. (status: ${res.status})`,
          );
        }

        const data = (await res.json()) as User;
        setUser(data);
      } catch (e) {
        console.error("[Header] /api/user 실패:", e);

        if (typeof document !== "undefined") {
          document.cookie = "isLoggedIn=; path=/; max-age=0";
        }
        if (!cancelled) {
          setUser(null);
        }
      } finally {
        if (!cancelled) {
          setCheckingUser(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isAuthRoute]);

  // 메뉴 버튼 클릭
  const handleMenuClick = () => {
    if (checkingUser) return; // 아직 상태 확인 중이면 무시

    if (!user) {
      alert("로그인 후 이용 가능한 메뉴입니다.");
      return;
    }

    setMenuOpen((v) => !v);
  };

  // 로그아웃
  const handleLogout = async () => {
    const ok = window.confirm("정말 로그아웃 하시겠어요?");
    if (!ok) return;

    try {
      await apiPost("/api/auth/logout");
    } catch (e: any) {
      console.error(e);
      alert(
        e?.message || "로그아웃 중 오류가 발생했지만, 다시 로그인해 주세요.",
      );
    } finally {
      // isLoggedIn 쿠키 제거
      if (typeof document !== "undefined") {
        document.cookie = "isLoggedIn=; path=/; max-age=0";
      }

      setUser(null);
      setMenuOpen(false);

      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("app-logout"));
      }

      router.push("/");
    }
  };

  // 조건부 렌더링 (Hook 뒤로 이동)
  if (isAuthRoute || isMapRoute) {
    return null;
  }

  return (
    <>
      <header className="absolute top-0 z-[100] flex h-[80px] w-full">
        <div className="mx-[100px] flex w-full items-center justify-between">
          <Link href="/">
            <div className="h-[60px] w-[180px] bg-neutral-200" />
          </Link>

          <div className="relative">
            <div className="flex items-center gap-[20px]">
              {/* 로그인 상태에 따라 UI 변경 */}
              {user ? (
                <span className="text-[22px] font-bold text-white">
                  {user.nickname} 님
                </span>
              ) : (
                <Link
                  href="/auth/login"
                  className="text-[22px] font-bold text-white"
                >
                  로그인
                </Link>
              )}

              <button
                ref={btnRef}
                onClick={handleMenuClick}
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                className="cursor-pointer"
              >
                <Image
                  src="/icons/MenuIcon.svg"
                  alt="메뉴아이콘"
                  width={30}
                  height={30}
                />
              </button>
            </div>

            {menuOpen && user && (
              <div
                ref={menuRef}
                className="fixed right-[100px] top-[75px] z-[200] w-[400px] rounded-[10px] border border-white/20 bg-white p-[40px] shadow-xl backdrop-blur"
              >
                <div className="mb-4 flex items-start gap-[20px] border-b border-[#959595] pb-[20px]">
                  <div className="h-[100px] w-[100px] rounded-full">
                    <img src="/images/AvatarImage.png" alt="프로필 이미지" />
                  </div>
                  <div className="flex flex-col gap-[10px]">
                    <p className="text-[22px] font-bold">
                      {user.nickname ?? "로그인 필요"}
                    </p>
                    <p className="text-[16px] text-[#646464]">
                      {user.email ?? "로그인 후 이용해 주세요"}
                    </p>
                  </div>
                </div>

                <nav className="flex flex-col gap-[20px] text-[18px] font-bold">
                  <Link
                    href="/trips"
                    className="cursor-pointer px-[20px]"
                    onClick={() => setMenuOpen(false)}
                  >
                    여행 일정
                  </Link>
                  <Link
                    href="/tripnotes"
                    className="cursor-pointer px-[20px]"
                    onClick={() => setMenuOpen(false)}
                  >
                    트립노트 모아보기
                  </Link>
                  <button
                    className="cursor-pointer px-[20px] text-left"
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
                    className="w-full cursor-pointer px-[20px] text-right text-[14px] text-[#646464]"
                    onClick={handleLogout}
                  >
                    로그아웃
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* 계정 설정 모달 */}
      <AccountSettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        currentNickname={user?.nickname}
        onNicknameUpdated={(newNickname) => {
          setUser((prev) => (prev ? { ...prev, nickname: newNickname } : prev));
        }}
      />
    </>
  );
}
