import Link from "next/link";
import Image from "next/image";

type Props = {
  id: string;
  title: string;       // "2025.11.04"
  summary: string;    // 카드 하단 요약
  coverUrl?: string;  // 대표 이미지
};

export default function TripNoteCard({ id, title, summary, coverUrl }: Props) {
  return (
    <Link
      href={`/tripnotes/${id}`}
      className="w-[430px] h-[360px] block overflow-hidden rounded-[10px] bg-white transition shadow-md"
    >
      <div className="relative h-[200px] w-full bg-neutral-200">
        {coverUrl ? (
          <Image
            src={coverUrl}
            alt=""
            fill
            className="object-cover transition-transform duration-300"
            sizes="(min-width: 1024px) 360px, 100vw"
          />
        ) : null}
      </div>

      <div className="bg-white p-[20px]">
        <p className="font-bold text-[22px] mb-[10px]">{title}</p>
        <p className="font-medium text-[18px] line-clamp-2">
          {summary}
        </p>
      </div>
    </Link>
  );
}
