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
};

export default function TripNoteForm({
  onGenerate,
  date,
  places = [],
  generating = false,
}: Props) {
  const [files, setFiles] = React.useState<File[]>([]);
  const [previews, setPreviews] = React.useState<string[]>([]);
  const fileRef = React.useRef<HTMLInputElement>(null);

  const maxCount = 9;
  const maxReached = previews.length >= maxCount;

  // 사진 추가하기 버튼, 영역 클릭
  const handlePick = () => {
    if (generating) return;
    if (maxReached) return; // 9장 이상이면 동작 안 함
    fileRef.current?.click();
  };

  const toDataURL = (f: File) =>
    new Promise<string>((resolve, reject) => {
      const fr = new FileReader();
      fr.onload = () => resolve(String(fr.result));
      fr.onerror = reject;
      fr.readAsDataURL(f);
    });

  // 파일 선택 시 files / previews를 한 번에 업데이트
  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || generating) return;

    const incoming = Array.from(fileList);

    // 현재 상태 스냅샷
    const prevFiles = files;
    const prevPreviews = previews;

    // 최대 9장 제한
    const available = Math.max(0, maxCount - prevFiles.length);
    if (available <= 0) return;

    const filesToAdd = incoming.slice(0, available);

    console.log("[TripNoteForm] handleFiles incoming =", incoming);
    console.log(
      "[TripNoteForm] prevFiles.length =",
      prevFiles.length,
      "filesToAdd.length =",
      filesToAdd.length,
    );

    const newPreviews = await Promise.all(filesToAdd.map(toDataURL));

    const nextFiles = [...prevFiles, ...filesToAdd];
    const nextPreviews = [...prevPreviews, ...newPreviews];

    console.log(
      "[TripNoteForm] nextFiles.length =",
      nextFiles.length,
      "nextPreviews.length =",
      nextPreviews.length,
    );

    setFiles(nextFiles);
    setPreviews(nextPreviews);
  };

  // 같은 사진 다시 선택할 수 있도록 value 비우기
  const handleInputChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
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
    return `${year}.${month}.${day}`;
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (generating) {
      console.log("[TripNoteForm] 이미 생성 중입니다. submit 무시");
      return;
    }
    onGenerate?.(files);
  };

  return (
    <form id="tripnote-form" onSubmit={onSubmit} className="p-[40px]">
      <div className="flex flex-col lg:flex-row gap-[40px]">
        {/* LEFT: 날짜 + 일정 리스트 영역 */}
        <div className="w-full lg:w-[710px]">
          {/* 날짜 */}
          <div className="mb-[40px]">
            <p className="font-bold text-[22px] pb-[20px]">날짜</p>

            <div className="w-full h-[52px] border rounded-[10px] border-[#646464] flex items-center">
              <span className="pl-[20px] font-normal text-[18px] text-[#323232]">
                {formatDateLabel(date)}
              </span>
            </div>
          </div>
          {/* 일정 리스트 */}
          <div>
            <p className="font-bold text-[22px] mb-[20px]">일정 리스트</p>

            {places.length === 0 ? (
              <div className="min-h-[120px] max-h-[380px] flex items-center justify-center border border-dashed border-[#646464] rounded-[10px]">
                <p className="text-[16px] text-[#959595]">
                  선택된 날짜의 일정이 없습니다.
                </p>
              </div>
            ) : (
              <div className="max-h-[380px] overflow-y-auto pr-1">
                <div className="flex flex-wrap gap-[20px]">
                  {places.map((p) => (
                    <div
                      key={p.id}
                      className="w-full md:w-[calc(50%-10px)] h-[80px] flex gap-[10px] rounded-[10px] border border-[#959595] bg-white p-[10px]"
                    >
                      {/* 장소 썸네일 */}
                      <div className="h-[60px] w-[60px] shrink-0 rounded-[10px] bg-neutral-200 overflow-hidden">
                        {p.imageUrl && (
                          <img
                            src={p.imageUrl}
                            alt={p.name}
                            className="h-full w-full object-cover"
                          />
                        )}
                      </div>
                      {/* 장소 정보 텍스트 */}
                      <div className="min-w-0 flex flex-col justify-between">
                        <div className="font-medium text-[16px] truncate">
                          {p.name}
                        </div>
                        <div className="text-[14px] text-neutral-600 truncate">
                          {p.address}
                        </div>
                        {p.category && (
                          <div className="text-[14px] text-[#666666] truncate">
                            {p.category}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT: 사진 추가하기 영역 */}
        <div className="w-full lg:w-[710px] mt-[40px] lg:mt-0 lg:ml-[40px]">
          {/* 제목 + 우측 상단 버튼 라인 */}
          <div className="mb-[12px] flex items-center justify-between">
            <p className="font-bold text-[22px]">사진 추가하기</p>
            <button
              type="button"
              onClick={handlePick}
              disabled={generating || maxReached}
              className="h-[32px] rounded-[8px] border border-[#646464] px-3 text-[14px] text-[#323232] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
            >
              {maxReached
                ? `최대 ${maxCount}장까지 업로드 가능`
                : "사진 선택"}
            </button>
          </div>

          {/* 사진 영역 */}
          <div
            role={previews.length === 0 ? "button" : undefined}
            tabIndex={previews.length === 0 ? 0 : -1}
            // 사진이 없을 때만 큰 박스 클릭으로 파일 선택 가능
            onClick={previews.length === 0 ? handlePick : undefined}
            onKeyDown={(e) => {
              if (previews.length > 0) return;
              if (e.key === "Enter" || e.key === " ") handlePick();
            }}
            className="w-full h-[360px] lg:h-[520px] rounded-[10px] border border-dashed border-[#646464] p-[20px] overflow-y-auto"
          >
            {previews.length === 0 ? (
              <div className="flex h-full items-center justify-center">
                <p className="text-[18px] text-[#959595]">
                  사진을 추가해주세요. (최대 {maxCount}장)
                </p>
              </div>
            ) : (
              <div
                className="grid grid-cols-2 md:grid-cols-3 gap-3"
                onClick={(e) => e.stopPropagation()}
              >
                {previews.map((src, idx) => (
                  <div
                    key={idx}
                    className="relative h-[180px] md:h-[200px] w-full overflow-hidden rounded-[10px]"
                  >
                    <img
                      src={src}
                      alt={`선택한 사진 ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                    {idx === 0 && (
                      <span className="absolute left-2 top-2 rounded-[12px] bg-black/70 px-2 py-1 text-[12px] text-white">
                        업로드 시 커버
                      </span>
                    )}
                    {/* 개별 사진 삭제 버튼 */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeLocalAt(idx);
                      }}
                      aria-label="삭제"
                      className="absolute right-1 top-1 h-7 w-7 rounded-full bg-black/60 text-white"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 실제 파일 선택 input */}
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
    </form>
  );
}
