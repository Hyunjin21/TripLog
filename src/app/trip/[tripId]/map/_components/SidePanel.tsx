"use client";

type Side = "left" | "right";

export default function SidePanel({
  side,
  open,
  width,
  children,
  title,
  onClose,
}: {
  side: Side;
  open: boolean;
  width: number;
  title?: string;
  onClose?: () => void;
  children?: React.ReactNode;
}) {
  const base =
    "fixed inset-y-0 top-0 bg-white shadow-xl border z-20 transition-all duration-200 ease-out will-change-transform";
  const sidePos = side === "left" ? "left-0 border-r" : "right-0 border-l";
  const transWhenClosed = side === "left" ? "-translate-x-full" : "translate-x-full";

  return (
    <aside
      className={`${base} ${sidePos} ${open ? "translate-x-0 opacity-100" : `${transWhenClosed} opacity-0 pointer-events-none`}`}
      style={{ width }}
      aria-hidden={!open}
    >
      {(title || onClose) && (
        <header className="flex items-center gap-2 px-4 py-3 border-b bg-gray-50">
          {title && <h2 className="font-semibold">{title}</h2>}
          {onClose && (
            <button
              onClick={onClose}
              className="ml-auto rounded px-2 py-1 text-sm hover:bg-gray-100"
              aria-label="패널 닫기"
            >
              닫기
            </button>
          )}
        </header>
      )}
      <div className="h-[calc(100%-49px)] overflow-auto">{children}</div>
    </aside>
  );
}
