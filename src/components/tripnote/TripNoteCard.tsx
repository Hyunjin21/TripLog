"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";

type Props = {
  tripId: string;
  noteId: string;
  title: string;
  content: string;
  coverUrl?: string;
  isShared?: boolean; 
};

export default function TripNoteCard({
  tripId,
  noteId,
  title,
  content,
  coverUrl,
  isShared,
}: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [imageError, setImageError] = useState(false);

  const imageSrc =
    !imageError && coverUrl && coverUrl.trim() !== ""
      ? coverUrl
      : "/images/BackgroundImage.jpg";

  const handleDelete = async (
    e: React.MouseEvent<HTMLButtonElement>,
  ) => {
    e.preventDefault();
    e.stopPropagation();

    if (loading) return;

    const ok = window.confirm(
      "정말 이 트립노트를 삭제할까요?\n삭제 후에는 복구할 수 없습니다.",
    );
    if (!ok) return;

    try {
      setLoading(true);

      const res = await fetch(`/api/trip-notes/${noteId}`, {
        method: "DELETE",
      });

      if (!res.ok && res.status !== 204) {
        const text = await res.text();
        let data: any = {};
        try {
          data = text ? JSON.parse(text) : {};
        } catch {
          data = { raw: text };
        }

        const msg =
          (data && data.message) ||
          `트립노트를 삭제하지 못했습니다. (status: ${res.status})`;
        alert(msg);
        return;
      }

      // 성공시 목록 새로고침
      router.refresh();
    } catch (e: any) {
      console.error("트립노트 삭제 중 오류:", e);
      alert(
        e?.message ??
          "트립노트를 삭제하는 중 오류가 발생했습니다.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative h-[360px] w-[430px] overflow-hidden rounded-[10px] bg-white shadow-md transition hover:-translate-y-1 hover:shadow-lg">
      {/* 우측 상단 삭제 버튼 */}
      <button
        type="button"
        onClick={handleDelete}
        disabled={loading}
        className="absolute right-2 top-2 z-20 rounded-full bg-black/60 px-3 py-1 text-[12px] text-white hover:bg-black/80"
      >
        {loading ? "삭제 중..." : "삭제"}
      </button>

      {/* 카드 본문 전체는 상세 페이지로 이동 */}
      <Link
        href={`/trips/${tripId}/tripnotes/${noteId}`}
        className="block h-full w-full"
      >
        {/* 대표 이미지 영역 */}
        <div className="relative h-[200px] w-full bg-neutral-200">
          <Image
            src={imageSrc}
            alt="트립노트 대표 이미지"
            fill
            className="object-cover transition-transform duration-300 hover:scale-105"
            sizes="(min-width: 1024px) 360px, 100vw"
            onError={() => setImageError(true)}
          />

          {/* 공유됨 뱃지 */}
          {isShared && (
            <span className="absolute left-2 top-2 z-10 rounded-full bg-black/70 px-2 py-1 text-[12px] font-medium text-white">
              공유됨
            </span>
          )}
        </div>

        {/* 텍스트 영역 */}
        <div className="bg-white p-[20px]">
          <p className="mb-[10px] text-[22px] font-bold">{title}</p>
          <p className="line-clamp-2 text-[18px] font-medium">
            {content}
          </p>
        </div>
      </Link>
    </div>
  );
}
