"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import AccountSettingsModal from "@/components/common/AccountSettingsModal";
import AlertModal from "@/components/common/AlertModal";
import { apiPost } from "@/lib/apiClient";

export type User = {
  id: number;
  email: string;
  nickname: string;
  provider: string;
  emailVerified: boolean;
  createdAt: string;
};

type AlertState = {
  open: boolean;
  type: "alert" | "confirm";
  title: string;
  desc: string;
  onConfirm?: () => void;
};

type HeaderClientProps = {
  initialUser: User | null;
};

// 공통 서브 컴포넌트들

function ProfileSection({ user }: { user: User | null }) {
  return (
    <div className="mb-6 flex items-center gap-4 border-b border-gray-100 pb-6">
      <div className="h-[60px] w-[60px] shrink-0 overflow-hidden rounded-full bg-gray-100">
        <img
          src="/images/AvatarImage.png"
          alt="Profile"
          className="h-full w-full object-cover"
        />
      </div>
      <div className="flex min-w-0 flex-col">
        <p className="truncate text-lg font-bold text-[#323232]">
          {user?.nickname}
        </p>
        <p className="truncate text-sm text-[#646464]">
          {user?.email}
        </p>
      </div>
    </div>
  );
}

function NavLinks({
  onCloseMenu,
  onOpenSettings,
}: {
  onCloseMenu: () => void;
  onOpenSettings: () => void;
}) {
  return (
    <nav className="flex flex-col gap-2">
      {/* 나의 여행 일정 */}
      <Link
        href="/"
        className="flex items-center rounded-[10px] px-4 py-3 text-base font-medium text-[#323232] transition-colors hover:bg-gray-50 hover:text-[#008CFF] group"
        onClick={onCloseMenu}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          className="mr-3 text-[#959595] transition-colors group-hover:text-[#008CFF]"
        >
          <path
            d="M19 4H5C3.89543 4 3 4.89543 3 6V20C3 21.1046 3.89543 22 5 22H19C20.1046 22 21 21.1046 21 20V6C21 4.89543 20.1046 4 19 4Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M16 2V6"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M8 2V6"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M3 10H21"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        나의 여행 일정
      </Link>

      {/* 트립노트 모아보기 */}
      <Link
        href="/tripnotes"
        className="flex items-center rounded-[10px] px-4 py-3 text-base font-medium text-[#323232] transition-colors hover:bg-gray-50 hover:text-[#008CFF] group"
        onClick={onCloseMenu}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          className="mr-3 text-[#959595] transition-colors group-hover:text-[#008CFF]"
        >
          <path
            d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M14 2V8H20"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M16 13H8"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M16 17H8"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M10 9H8"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        트립노트 모아보기
      </Link>

      {/* 계정 설정 */}
      <button
        type="button"
        className="flex w-full items-center rounded-[10px] px-4 py-3 text-left text-base font-medium text-[#323232] transition-colors hover:bg-gray-50 hover:text-[#008CFF] group"
        onClick={() => {
          onCloseMenu();
          onOpenSettings();
        }}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="mr-3 text-[#959595] transition-colors group-hover:text-[#008CFF]"
        >
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.6 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.6V4a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9 1.65 1.65 0 0 0 20.91 10H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
        </svg>
        계정 설정
      </button>
    </nav>
  );
}

function DesktopMenu({
  user,
  onCloseMenu,
  onLogoutClick,
  onOpenSettings,
}: {
  user: User | null;
  onCloseMenu: () => void;
  onLogoutClick: () => void;
  onOpenSettings: () => void;
}) {
  return (
    <>
      <ProfileSection user={user} />
      <NavLinks onCloseMenu={onCloseMenu} onOpenSettings={onOpenSettings} />
      <div className="mt-6 border-t border-gray-100 pt-4">
        <button
          type="button"
          className="w-full rounded-[10px] px-4 py-2 text-right text-sm font-medium text-[#959595] transition-colors hover:text-[#008CFF]"
          onClick={onLogoutClick}
        >
          로그아웃
        </button>
      </div>
    </>
  );
}

// 메인 컴포넌트

export default function HeaderClient({ initialUser }: HeaderClientProps) {
  const pathname = usePathname();
  const router = useRouter();

  const isAuthRoute =
    pathname?.startsWith("/auth/") || pathname?.startsWith("/password/");
  const isMapRoute = /^\/trips\/[^/]+\/map$/.test(pathname ?? "");

  const [menuOpen, setMenuOpen] = React.useState(false);
  const [settingsOpen, setSettingsOpen] = React.useState(false);
  const btnRef = React.useRef<HTMLButtonElement | null>(null);
  const menuRef = React.useRef<HTMLDivElement | null>(null);

  const [user, setUser] = React.useState<User | null>(initialUser);

  const [alertState, setAlertState] = React.useState<AlertState>({
    open: false,
    type: "alert",
    title: "",
    desc: "",
  });

  const showAlert = (
    title: string,
    desc: string,
    onConfirm?: () => void,
  ) => {
    setAlertState({
      open: true,
      type: "alert",
      title,
      desc,
      onConfirm,
    });
  };

  const showConfirm = (
    title: string,
    desc: string,
    onConfirm: () => void,
  ) => {
    setAlertState({
      open: true,
      type: "confirm",
      title,
      desc,
      onConfirm,
    });
  };

  const closeAlert = () => {
    setAlertState((prev) => ({ ...prev, open: false }));
  };

  // 전역 로그아웃 이벤트
  React.useEffect(() => {
    function handleAppLogout() {
      setUser(null);
      setMenuOpen(false);
    }

    if (typeof window === "undefined") return;
    window.addEventListener("app-logout", handleAppLogout);
    return () => window.removeEventListener("app-logout", handleAppLogout);
  }, []);

  // 메뉴 바깥 클릭 닫기 (데스크탑 드롭다운용)
  React.useEffect(() => {
    function onDown(e: MouseEvent) {
      const t = e.target as Node;

      if (
        menuOpen &&
        !menuRef.current?.contains(t) &&
        !btnRef.current?.contains(t)
      ) {
        // 모바일에서는 전역 바깥 클릭 닫기 금지
        if (typeof window !== "undefined" && window.innerWidth >= 768) {
          setMenuOpen(false);
        }
      }
    }

    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [menuOpen]);

  // 모바일에서 메뉴 열릴 때 body 스크롤 막기
  React.useEffect(() => {
    if (typeof document === "undefined" || typeof window === "undefined")
      return;
    if (!menuOpen) return;
    if (window.innerWidth >= 768) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [menuOpen]);

  // 로그인 직후 isLoggedIn 쿠키가 있으면 한 번 더 조회
  React.useEffect(() => {
    if (user) return;

    if (typeof document === "undefined") return;

    const hasLoginHint = document.cookie
      .split(";")
      .some((c) => c.trim().startsWith("isLoggedIn=true"));

    // 쿠키 힌트도 없으면 비로그인
    if (!hasLoginHint) return;

    let cancelled = false;

    (async () => {
      try {
        const res = await fetch("/api/user", {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        });

        if (!res.ok) {
          // 401/403 등: 세션 만료 같은 상황이므로 그냥 무시
          return;
        }

        const data = (await res.json()) as User;
        if (!cancelled) {
          setUser(data);
        }
      } catch (e) {
        console.error("[HeaderClient] /api/user 클라이언트 조회 실패:", e);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [user, pathname]);

  // 비로그인 시 팝업 → 확인 누르면 로그인 페이지로 이동
  const handleMenuClick = () => {
    if (!user) {
      showAlert(
        "로그인 필요",
        "로그인 후 이용 가능한 메뉴입니다.",
        () => {
          closeAlert();
          router.push("/auth/login");
        },
      );
      return;
    }
    setMenuOpen((v) => !v);
  };

  const processLogout = async () => {
    closeAlert();

    try {
      await apiPost("/api/auth/logout");
    } catch (e: any) {
      console.error(e);
      showAlert(
        "알림",
        e?.message ||
          "로그아웃 중 오류가 발생했지만,\n다시 로그인해 주세요.",
      );
    } finally {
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

  const handleLogoutClick = () => {
    showConfirm("로그아웃", "정말 로그아웃 하시겠어요?", processLogout);
  };

  const handleCloseMenu = () => setMenuOpen(false);
  const handleOpenSettings = () => setSettingsOpen(true);

  // 인증/지도 페이지에서는 헤더 숨김
  if (isAuthRoute || isMapRoute) return null;

  return (
    <>
      {/* 상단 헤더 */}
      <header className="absolute top-0 z-[100] w-full">
        <div className="flex h-[80px] items-center justify-between px-6 md:px-[120px]">
          {/* 로고 */}
          <Link href="/" className="flex items-center gap-2">
            <Image
              src="/images/LogoWhiteImage.png"
              alt="TripLog Logo"
              width={120}
              height={36}
              priority
              className="h-[36px] w-[120px] drop-shadow-md"
            />
          </Link>

          {/* 우측 메뉴 영역 */}
          <div className="relative flex items-center gap-4 md:gap-6">
            {/* 데스크탑: 닉네임 / 로그인 버튼 */}
            <div className="hidden min-w-[120px] text-right md:block">
              {user ? (
                <span className="text-lg font-bold text-white drop-shadow-sm">
                  {user.nickname} 님
                </span>
              ) : (
                <Link
                  href="/auth/login"
                  className="text-lg font-bold text-white transition-opacity hover:opacity-80"
                >
                  로그인
                </Link>
              )}
            </div>

            {/* 햄버거 버튼 */}
            <button
              ref={btnRef}
              type="button"
              onClick={handleMenuClick}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/20 backdrop-blur-sm"
              aria-label="메뉴 열기"
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="white"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>

            {/* 데스크탑 드롭다운 */}
            {menuOpen && user && (
              <div
                ref={menuRef}
                className="absolute right-0 top-[60px] hidden w-[300px] origin-top-right animate-fade-in-down rounded-[20px] bg-white p-6 shadow-2xl ring-1 ring-black/5 md:block md:w-[360px]"
              >
                <DesktopMenu
                  user={user}
                  onCloseMenu={handleCloseMenu}
                  onLogoutClick={handleLogoutClick}
                  onOpenSettings={handleOpenSettings}
                />
              </div>
            )}
          </div>
        </div>
      </header>

      {/* 모바일: 오른쪽 → 왼쪽 슬라이드 패널 */}
      {user && (
        <div
          className={`fixed inset-0 z-[150] flex justify-end transition-opacity duration-200 md:hidden ${
            menuOpen
              ? "pointer-events-auto opacity-100"
              : "pointer-events-none opacity-0"
          }`}
        >
          {/* 오버레이 */}
          <div
            className="absolute inset-0 z-10 bg-black/50"
            onClick={handleCloseMenu}
          />

          {/* 패널 */}
          <div
            className={`relative z-[200] flex h-full w-[80%] max-w-[320px] flex-col bg-white shadow-xl transition-transform duration-300 ${
              menuOpen ? "translate-x-0" : "translate-x-full"
            }`}
          >
            {/* 상단 바: 로고 + 닫기 */}
            <div className="flex items-center justify-between border-b border-[#E5E5E5] px-4 py-3">
              <Link
                href="/"
                onClick={handleCloseMenu}
                className="flex items-center"
              >
                <Image
                  src="/images/LogoImage.png"
                  alt="TripLog Logo"
                  width={100}
                  height={32}
                  className="h-[32px] w-[100px]"
                />
              </Link>
              <button
                type="button"
                aria-label="닫기"
                className="p-1"
                onClick={handleCloseMenu}
              >
                <Image
                  src="/icons/CloseIcon.svg"
                  alt="메뉴 닫기"
                  width={24}
                  height={24}
                />
              </button>
            </div>

            {/* 중간 내용: 프로필 + 메뉴 */}
            <div className="flex-1 overflow-y-auto px-4 py-4">
              <ProfileSection user={user} />
              <NavLinks
                onCloseMenu={handleCloseMenu}
                onOpenSettings={handleOpenSettings}
              />
            </div>

            {/* 하단 고정 로그아웃 */}
            <div className="border-t border-[#E5E5E5] px-4 py-3">
              <button
                type="button"
                className="w-full text-right text-[14px] text-[#646464]"
                onClick={handleLogoutClick}
              >
                로그아웃
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 계정 설정 모달 */}
      <AccountSettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        currentNickname={user?.nickname}
        onNicknameUpdated={(newNickname) =>
          setUser((prev) =>
            prev ? { ...prev, nickname: newNickname } : prev,
          )
        }
      />

      {/* 공통 알림 모달 */}
      <AlertModal
        open={alertState.open}
        type={alertState.type}
        title={alertState.title}
        description={alertState.desc}
        onClose={closeAlert}
        onConfirm={alertState.onConfirm}
      />
    </>
  );
}
