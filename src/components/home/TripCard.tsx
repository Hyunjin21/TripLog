import Link from "next/link";
import * as React from "react";

type Props = {
  tripId: string;
  title: string;
  date: string;
  cover?: string | null;
  onDelete?: (tripId: string) => void;
  isNew?: boolean;
};

export default function TripCard({
  tripId,
  title,
  date,
  cover,
  onDelete,
  isNew,
}: Props) {
  const handleDeleteClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();

    if (!onDelete) return;
    onDelete(tripId);
  };

  const hasCover = !!cover && cover.trim() !== "";

  return (
    <Link
      href={`/trips/${tripId}/map`}
      data-trip-card
      className={`
        group/tripcard relative shrink-0 overflow-hidden rounded-[12px] shadow-lg transition-all duration-500
        h-[200px] w-[300px]
        md:h-[250px] md:w-[380px]
        ${
          isNew
            ? "border-2 border-[#008CFF] ring-4 ring-[#008CFF]/20"
            : "border border-white/10"
        }
        ${hasCover ? "bg-black/40" : "bg-black/60"}
      `}
    >
      {/* NEW 뱃지 */}
      {isNew && (
        <div className="absolute left-3 top-3 z-30 rounded-full bg-[#008CFF] px-3 py-1 text-xs font-bold text-white shadow-md">
          NEW
        </div>
      )}

      {/* 삭제 버튼 */}
      {onDelete && (
        <button
          type="button"
          onClick={handleDeleteClick}
          title="여행 삭제"
          className="absolute right-[12px] top-[12px] z-30 flex h-[28px] w-[28px] items-center justify-center rounded-full bg-black/40 text-white opacity-0 transition-all hover:bg-black/60 group-hover/tripcard:opacity-100"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
          </svg>
        </button>
      )}

      {hasCover ? (
        <>
          {/* 이미지 카드 모드 */}
          <img
            src={cover!}
            alt="여행 대표 이미지"
            className="h-full w-full object-cover transition-transform duration-500 group-hover/tripcard:scale-[1.05]"
          />

          {/* 이미지 위 오버레이 */}
          <div className="absolute inset-0 z-10 bg-gradient-to-t from-black/70 via-black/50 to-black/30" />

          {/* 텍스트 레이어 */}
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center text-white">
            <p className="line-clamp-1 px-4 text-center text-[22px] md:text-[32px] font-bold">
              {title}
            </p>
            <p className="mt-[20px] text-[18px] md:text-[22px] font-medium">{date}</p>
          </div>
        </>
      ) : (
        <>
          {/* 이미지 없는 카드용 그라데이션 배경 */}
          <div className="absolute inset-0 z-10 bg-gradient-to-t from-black/70 via-black/50 to-black/30" />
          {/* 텍스트 레이어 */}
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center text-white">
            <p className="line-clamp-1 px-4 text-center text-[22px] md:text-[32px] font-bold">
              {title}
            </p>
            <p className="mt-[20px] text-[18px] md:text-[22px] font-medium">
              {date}
            </p>
          </div>
        </>
      )}
    </Link>
  );
}
