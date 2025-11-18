"use client";

type Side = "left" | "right";

export default function DockPanel({
  side,
  width,
  open,
  label,
  onToggle,
  embedded = false,
  tabTop = 64, // 기본 모드는 유지되므로 props는 남김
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
  // ✅ embedded 모드: 부모 flex 레이아웃에만 참여 (탭은 렌더하지 않음)
  if (embedded) {
    return (
      <div
        // className="relative h-full bg-white border-r shadow-sm flex flex-col shrink-0 pointer-events-auto"
        // style={{ width }}
        // aria-label={`${label} 패널`}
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

  // ✅ 기본(슬라이드) 모드: 기존 동작 유지
  const panelTransform =
    side === "left"
      ? open ? "translateX(0px)" : `translateX(-${width}px)`
      : open ? "translateX(0px)" : `translateX(${width}px)`;

  const tabTransform =
    side === "left"
      ? `translateX(${open ? width : 0}px)`
      : `translateX(${open ? -width : 0}px)`;

  const sidePos = side === "left" ? "left-0" : "right-0";

  return (
    <>
      <button
        onClick={onToggle}
        className={`fixed ${sidePos} z-30 ${side === "left" ? "rounded-r" : "rounded-l"}
                    px-3 py-2 text-sm bg-white shadow border`}
        style={{ top: tabTop, transform: tabTransform }}
        aria-label={`${label} 패널 토글`}
      >
        {label}
      </button>

      <aside
        className={`fixed ${sidePos} inset-y-0 bg-white shadow-xl border z-20
                    transition-transform duration-200 ease-out will-change-transform`}
        style={{ width, transform: panelTransform }}
        aria-hidden={!open}
      >
        <div className="h-full overflow-auto">{children}</div>
      </aside>
    </>
  );
}
