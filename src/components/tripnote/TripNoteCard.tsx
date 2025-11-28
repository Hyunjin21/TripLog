"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import AlertModal from "@/components/common/AlertModal";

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
  const [loading, setLoading] = React.useState(false);
  const [imageError, setImageError] = React.useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = React.useState(false);

  const imageSrc =
    !imageError && coverUrl && coverUrl.trim() !== ""
      ? coverUrl
      : "/images/BackgroundImage.jpg";

  const openDeleteModal = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (loading) return;
    setDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (loading) return;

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

      setDeleteModalOpen(false);
      router.refresh();
    } catch (e: any) {
      console.error("트립노트 삭제 중 오류:", e);
      alert(
        e?.message ?? "트립노트를 삭제하는 중 오류가 발생했습니다.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative">
      {/* 카드 본체 */}
      <div className="group relative h-[360px] w-full overflow-hidden rounded-[10px] border border-[#E5E5E5] bg-[#FFFFFF] shadow-md transition-all hover:-translate-y-1 hover:shadow-lg">
        {/* 삭제 버튼 */}
        <button
          type="button"
          onClick={openDeleteModal}
          disabled={loading}
          title="삭제하기"
          className="absolute right-3 top-3 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-[#FFFFFF]/85 backdrop-blur-sm text-[#646464] shadow-sm opacity-0 transition-all hover:bg-[#E5E5E5] hover:text-[#323232] group-hover:opacity-100"
        >
          {loading ? (
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-[#959595] border-t-transparent" />
          ) : (
            <svg
              width="18"
              height="18"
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
          )}
        </button>

        {/* 카드 전체 클릭 시 상세로 이동 */}
        <Link
          href={`/trips/${tripId}/tripnotes/${noteId}`}
          className="block h-full w-full"
        >
          {/* 이미지 영역 */}
          <div className="relative h-[200px] w-full overflow-hidden bg-[#E5E5E5]">
            <Image
              src={imageSrc}
              alt="트립노트 대표 이미지"
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-110"
              sizes="(min-width: 1024px) 360px, 100vw"
              onError={() => setImageError(true)}
            />

            {/* 공유됨 뱃지 */}
            {isShared && (
              <span className="absolute left-3 top-3 z-10 rounded-full bg-[#008CFF] px-3 py-1 text-[12px] font-bold text-[#FFFFFF] shadow-md">
                공유됨
              </span>
            )}

            {/* 호버 시 살짝 올라오는 그라데이션 */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
          </div>

          {/* 텍스트 영역 */}
          <div className="flex h-[160px] flex-col justify-between bg-[#FFFFFF] p-5">
            {/* 제목 */}
            <p className="mb-2 line-clamp-1 text-[18px] font-bold text-[#323232] transition-colors group-hover:text-[#008CFF]">
              {title}
            </p>

            {/* 내용 프리뷰 */}
            <p className="line-clamp-2 text-[14px] leading-relaxed text-[#646464]">
              {content || "작성된 내용이 없습니다."}
            </p>

            {/* 하단 자세히 보기 */}
            <div className="mt-4 flex items-center justify-end">
              <span className="text-[12px] font-medium text-[#959595] transition-colors group-hover:text-[#008CFF]">
                자세히 보기 &rarr;
              </span>
            </div>
          </div>
        </Link>
      </div>

      {/* 삭제 확인 모달 */}
      <AlertModal
        open={deleteModalOpen}
        type="confirm"
        title="트립노트 삭제"
        description={
          "정말 이 트립노트를 삭제할까요?\n삭제 후에는 복구할 수 없습니다."
        }
        onClose={() => {
          if (loading) return;
          setDeleteModalOpen(false);
        }}
        onConfirm={handleConfirmDelete}
        confirmLabel={loading ? "삭제 중..." : "삭제"}
        cancelLabel="취소"
      />
    </div>
  );
}
