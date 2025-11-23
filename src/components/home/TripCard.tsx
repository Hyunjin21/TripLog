import Link from "next/link";
import * as React from "react";

type Props = {
  tripId: string;
  title: string;
  date: string;
  cover: string;
  onDelete?: (tripId: string) => void;
};

export default function TripCard({ tripId, title, date, cover, onDelete }: Props) {
  const handleDeleteClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();

    if (!onDelete) return;
    onDelete(tripId);
  };

  return (
    <Link
      href={`/trips/${tripId}/map`}
      className="group relative h-[250px] w-[400px] shrink-0 overflow-hidden rounded-[30px] shadow"
    >
      {/* 배경 이미지 */}
      <img
        src={cover}
        alt="기본 배경 이미지"
        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
      />

      {/* 삭제 버튼 */}
      {onDelete && (
        <button
          type="button"
          onClick={handleDeleteClick}
          className="absolute right-[15px] top-[15px] z-20 flex h-[30px] w-[30px] items-center justify-center"
        >
          <img
            src="/icons/CloseWhiteIcon.svg"
            alt="여행 삭제"
            className="h-full w-full cursor-pointer"
          />
        </button>
      )}

      {/* 여행 정보 */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
      <div className="absolute inset-0 flex flex-col items-center justify-center text-white">
        <p className="text-[32px] font-bold">{title}</p>
        <p className="mt-[20px] text-[22px] font-medium">{date}</p>
      </div>
    </Link>
  );
}
