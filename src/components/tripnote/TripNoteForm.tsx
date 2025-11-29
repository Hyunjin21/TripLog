"use client";

import * as React from "react";

type Place = {
  id: string;
  name: string;
  category?: string;
  address: string;
  imageUrl?: string;
};

type Props = {
  onGenerate?: (files: File[]) => void;
  date?: string;
  places?: Place[];
  generating?: boolean; // 중복 submit 방지용
  title?: string;       
};

export default function TripNoteForm({
  onGenerate,
  date,
  places = [],
  generating = false,
  title,
}: Props) {
  const [files, setFiles] = React.useState<File[]>([]);
  const [previews, setPreviews] = React.useState<string[]>([]);
  const fileRef = React.useRef<HTMLInputElement>(null);

  const maxCount = 9;
  const maxReached = previews.length >= maxCount;

  const handlePick = () => {
    if (generating) return;
    if (maxReached) return;
    fileRef.current?.click();
  };

  const toDataURL = (f: File) =>
    new Promise<string>((resolve, reject) => {
      const fr = new FileReader();
      fr.onload = () => resolve(String(fr.result));
      fr.onerror = reject;
      fr.readAsDataURL(f);
    });

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || generating) return;

    const incoming = Array.from(fileList);
    const prevFiles = files;
    const prevPreviews = previews;

    const available = Math.max(0, maxCount - prevFiles.length);
    if (available <= 0) return;

    const filesToAdd = incoming.slice(0, available);
    const newPreviews = await Promise.all(filesToAdd.map(toDataURL));

    const nextFiles = [...prevFiles, ...filesToAdd];
    const nextPreviews = [...prevPreviews, ...newPreviews];

    setFiles(nextFiles);
    setPreviews(nextPreviews);
  };

  const handleInputChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    await handleFiles(e.target.files);
    e.target.value = "";
  };

  const removeLocalAt = (idx: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== idx));
    setPreviews((prev) => prev.filter((_, i) => i !== idx));
  };

  const formatDateLabel = (dateStr?: string) => {
    if (!dateStr) return "날짜 정보가 없습니다";
    const [year, month, day] = dateStr.split("-");
    return `${year}년 ${month}월 ${day}일`;
  };

  const safeTitle =
    title ||
    (date ? `${formatDateLabel(date)}의 트립노트` : "오늘의 트립노트");

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (generating) {
      console.log("[TripNoteForm] 이미 생성 중입니다. submit 무시");
      return;
    }
    onGenerate?.(files);
  };

  return (
    <form id="tripnote-form" onSubmit={onSubmit} onClick={(e) => {e.stopPropagation();}} className="w-full">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
        {/* LEFT: 제목 + 날짜 + 일정 리스트 */}
        <div className="flex flex-col gap-8">
          {/* 제목 */}
          <div>
            <h3 className="mb-2 text-lg font-bold text-[#323232]">제목</h3>
            <div className="flex h-[52px] w-full items-center rounded-[10px] border border-gray-200 bg-gray-50 px-4 text-[#323232]">
              {safeTitle}
            </div>
          </div>

          {/* 날짜 */}
          <div>
            <h3 className="mb-2 text-lg font-bold text-[#323232]">여행 날짜</h3>
            <div className="flex h-[52px] w-full items-center rounded-[10px] border border-gray-200 bg-gray-50 px-4 text-[#323232]">
              {formatDateLabel(date)}
            </div>
          </div>

          {/* 일정 리스트 */}
          <div className="flex flex-1 flex-col">
            <h3 className="mb-4 text-lg font-bold text-[#323232]">
              방문한 장소들
            </h3>

            <div className="min-h-[300px] flex-1 rounded-[10px] border border-gray-200 bg-gray-50 p-4">
              {places.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-[#959595]">
                  <p className="text-sm">선택된 날짜에 일정이 없어요.</p>
                </div>
              ) : (
                <div className="grid max-h-[400px] grid-cols-1 gap-3 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-gray-300">
                  {places.map((p) => (
                    <div
                      key={p.id}
                      className="rounded-xl border bg-white p-3 shadow-sm transition border-gray-200 hover:border-gray-300"
                    >
                      <div className="flex items-start gap-3">
                        {/* 썸네일 */}
                        <div className="mt-0.5 h-14 w-14 shrink-0 overflow-hidden rounded-md bg-gray-100 flex items-center justify-center">
                          {p.imageUrl ? (
                            <img
                              src={p.imageUrl}
                              alt={p.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <img
                              src="/icons/small_logo_Icon.png"
                              alt="기본 이미지"
                              className="h-14 w-14 rounded-md object-contain opacity-80"
                            />
                          )}
                        </div>
                        {/* 텍스트 */}
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-[#323232]">
                            {p.name}
                          </p>
                          <p className="truncate text-xs text-[#646464]">
                            {p.address}
                          </p>
                          {p.category && (
                            <span className="mt-1 inline-block rounded-full border px-2 py-0.5 text-[11px] text-[#646464]">
                              {p.category}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT: 사진 선택 */}
        <div className="flex h-full flex-col">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-bold text-[#323232]">
              사진 선택
              <span className="ml-2 text-sm font-normal text-[#959595]">
                ({previews.length}/{maxCount})
              </span>
            </h3>
            <button
              type="button"
              onClick={handlePick}
              disabled={generating || maxReached}
              className="rounded-[8px] bg-gray-100 px-3 py-1.5 text-sm font-medium text-[#323232] transition-colors hover:bg-gray-200 disabled:opacity-50"
            >
              + 사진 추가
            </button>
          </div>

          <div
            onClick={previews.length === 0 ? handlePick : undefined}
            className={`
              relative flex min-h-[400px] w-full flex-1 flex-col overflow-hidden rounded-[10px] border-2 transition-colors
              ${
                previews.length === 0
                  ? "cursor-pointer border-dashed border-gray-300 bg-gray-50 hover:border-gray-400 hover:bg-gray-100"
                  : "border-gray-200 bg-white"
              }
            `}
          >
            {previews.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-[#959595]">
                <p className="font-medium">
                  이곳을 클릭하여 사진을 업로드하세요
                </p>
                <p className="mt-1 text-sm text-[#959595]">
                  최대 {maxCount}장까지 선택 가능
                </p>
              </div>
            ) : (
              <div className="h-full overflow-y-auto p-4 scrollbar-thin">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {previews.map((src, idx) => (
                    <div
                      key={idx}
                      className="group relative aspect-square overflow-hidden rounded-[10px] border border-gray-200 bg-gray-100 shadow-sm"
                    >
                      <img
                        src={src}
                        alt={`선택한 사진 ${idx + 1}`}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />

                      {idx === 0 && (
                        <div className="absolute left-2 top-2 rounded-full bg-[#008CFF] px-2 py-0.5 text-[10px] font-bold text-white shadow-sm">
                          대표
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeLocalAt(idx);
                        }}
                        aria-label="삭제"
                        className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-black/50 text-white opacity-0 transition-opacity hover:bg-red-500 group-hover:opacity-100"
                      >
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="3"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <line x1="18" y1="6" x2="6" y2="18" />
                          <line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                      </button>
                    </div>
                  ))}

                  {!maxReached && (
                    <button
                      type="button"
                      onClick={handlePick}
                      className="flex aspect-square flex-col items-center justify-center rounded-[10px] border border-dashed border-gray-300 bg-gray-50 text-[#959595] transition-all hover:border-gray-400 hover:bg-gray-100"
                    >
                      <span className="mb-1 text-2xl">+</span>
                      <span className="text-xs">추가하기</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={handleInputChange}
            />
          </div>
        </div>
      </div>
    </form>
  );
}
