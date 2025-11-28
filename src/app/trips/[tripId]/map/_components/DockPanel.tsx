"use client";

type Side = "left" | "right";

export default function DockPanel({
  side,
  width,
  open,
  label,
  onToggle,
  embedded = false,
  tabTop = 64,
  children,
}: {
  side: Side;
  tabTop?: number;
  width: number;
  open: boolean;
  label: string;
  onToggle: () => void;
  embedded?: boolean;
  children?: React.ReactNode;
}) {
  // ✅ embedded 모드
  if (embedded) {
    return (
      <div
        className={[
          "relative h-full bg-white border-r shadow-sm flex flex-col shrink-0 overflow-hidden transition-[width,opacity] duration-200",
          open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none",
        ].join(" ")}
        style={{ width: open ? width : 0 }}
        aria-label={`${label} 패널`}
        aria-hidden={!open}
      >
        <div className="min-h-0 flex-1 overflow-auto">
          {children}
        </div>
      </div>
    );
  }

  // ✅ 기본(슬라이드) 모드
  const panelTransform =
    side === "left"
      ? open
        ? "translateX(0px)"
        : `translateX(-${width}px)`
      : open
        ? "translateX(0px)"
        : `translateX(${width}px)`;

  const tabTransform =
    side === "left"
      ? `translateX(${open ? width : 0}px)`
      : `translateX(${open ? -width : 0}px)`;

  const sidePos = side === "left" ? "left-0" : "right-0";

  // ⭐ 여기서 헤더 z-[100] 기준으로 레이어 분리
  const panelZIndex = side === "left" ? 50 : 150; // Left < 100, Right > 100
  const tabZIndex = side === "left" ? 60 : 160;
    const isLeft = side === "left";


  return (
    <>
      <button
        onClick={onToggle}
        className={`fixed ${sidePos} ${side === "left" ? "rounded-r" : "rounded-l"}
                    px-2 py-4 text-sm  bg-[#008CFF] text-white          // ⭐ 파란 배경 + 흰 글씨
              shadow border border-transparent // ⭐ 테두리 제거 느낌
              hover:bg-[#0077d6]              // 호버 시 조금 진하게
              transition-colors`}
        style={{ top: tabTop, transform: tabTransform, zIndex: tabZIndex }}
        aria-label={`${label} 패널 토글`}
      >
        {label}
      </button>
      

      <aside
        className={`fixed ${sidePos} inset-y-0 bg-white shadow-xl border
                    transition-transform duration-200 ease-out will-change-transform`}
        style={{ width, transform: panelTransform, zIndex: panelZIndex }}
        aria-hidden={!open}
      >
        <div className="h-full overflow-auto">{children}</div>
      </aside>
    </>
  );
}
