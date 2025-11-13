"use client";

type Side = "left" | "right";

export default function DockPanel({
  side,
  tabTop = 64,           // ✅ 탭(책갈피)만 화면 위에서부터 위치(px)
  width,
  open,
  label,
  onToggle,
  children,
}: {
  side: Side;
  tabTop?: number;        // ✅ camelCase
  width: number;
  open: boolean;
  label: string;
  onToggle: () => void;
  children?: React.ReactNode;
}) {
  // 슬라이드 변환
  const panelTransform =
    side === "left"
      ? (open ? "translateX(0px)" : `translateX(-${width}px)`)
      : (open ? "translateX(0px)" : `translateX(${width}px)`);

  const tabTransform =
    side === "left"
      ? `translateX(${open ? width : 0}px)`
      : `translateX(${open ? -width : 0}px)`;

  const sidePos = side === "left" ? "left-0" : "right-0";

  return (
    <>
      {/* 탭: 항상 보임, 패널 가장자리와 함께 이동 */}
      <button
        onClick={onToggle}
        className={`fixed ${sidePos} z-30 ${side === "left" ? "rounded-r" : "rounded-l"}
                    px-3 py-2 text-sm bg-white shadow border`}
        style={{ top: tabTop, transform: tabTransform }}
        aria-label={`${label} 패널 토글`}
      >
        {label}
      </button>

      {/* 패널 본체: 화면 맨 위부터 꽉 채움 (헤더는 z-30으로 올려두면 위에 뜸) */}
      <aside
        className={`fixed ${sidePos} inset-y-0 bg-white shadow-xl border z-20
                    transition-transform duration-200 ease-out will-change-transform`}
        style={{ width, transform: panelTransform }}
        aria-hidden={!open}
      >
        {/* 필요시 내부에 header 넣고, 아래 영역에 overflow-auto 주면 됨 */}
        <div className="h-full overflow-auto">{children}</div>
      </aside>
    </>
  );
}
