"use client";

import * as React from "react";
import { Calendar } from "@/components/ui/calendar"; 

type Place = { id: string; title: string; subtitle?: string };

const MOCK_PLACES: Place[] = [
  { id: "1", title: "제주오설록 티뮤지엄", subtitle: "대한민국 서귀포시" },
  { id: "2", title: "제주오설록 티뮤지엄", subtitle: "대한민국 서귀포시" },
  { id: "3", title: "제주오설록 티뮤지엄", subtitle: "대한민국 서귀포시" },
  { id: "4", title: "제주오설록 티뮤지엄", subtitle: "대한민국 서귀포시" },
  { id: "5", title: "제주오설록 티뮤지엄", subtitle: "대한민국 서귀포시" },
  { id: "6", title: "제주오설록 티뮤지엄", subtitle: "대한민국 서귀포시" },
  { id: "7", title: "제주오설록 티뮤지엄", subtitle: "대한민국 서귀포시" },
  { id: "8", title: "제주오설록 티뮤지엄", subtitle: "대한민국 서귀포시" },
  { id: "9", title: "제주오설록 티뮤지엄", subtitle: "대한민국 서귀포시" },
];

type Props = {
  onGenerate?: (images: string[]) => void;
};

export default function TripNoteForm({ onGenerate }: Props) {
  const [places] = React.useState<Place[]>(MOCK_PLACES);
  const [images, setImages] = React.useState<string[]>([]);
  const fileRef = React.useRef<HTMLInputElement>(null);

  const [date, setDate] = React.useState<Date | undefined>(undefined);
  const [isCalendarOpen, setIsCalendarOpen] = React.useState(false);

  const handlePick = () => fileRef.current?.click();

  const handleFiles = async (files: FileList | null) => {
    if (!files) return;
    const arr = Array.from(files);

    const toDataURL = (f: File) =>
      new Promise<string>((resolve, reject) => {
        const fr = new FileReader();
        fr.onload = () => resolve(String(fr.result));
        fr.onerror = reject;
        fr.readAsDataURL(f);
      });

    const newUrls = await Promise.all(arr.map(toDataURL));
    setImages((prev) => {
      const merged = [...prev, ...newUrls].slice(0, 10);
      return merged;
    });
  };

  const removeAt = (idx: number) =>
    setImages((prev) => prev.filter((_, i) => i !== idx));

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem("tripnote:new:images", JSON.stringify(images));
    onGenerate?.(images);
  };

  const formatDateLabel = (d?: Date) => {
    if (!d) return "날짜를 선택해주세요";
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}.${month}.${day}`;
  };

  const handleDateSelect = (selected: Date | undefined) => {
    if (!selected) return;
    setDate(selected);
    setIsCalendarOpen(false); 
  };

  return (
    <form id="tripnote-form" onSubmit={onSubmit} className="p-[40px]">
      <div className="flex">
        {/* left */}
        <div>
          <div className="mb-[40px]">
            <p className="font-bold text-[22px] pb-[20px]">날짜</p>

            <div className="relative w-[710px]">
              <button
                type="button"
                className="w-full h-[52px] border rounded-[10px] border-[#646464] flex items-center"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsCalendarOpen((prev) => !prev);
                }}
              >
                <span
                  className={`pl-[20px] font-normal text-[18px] ${
                    date ? "text-[#323232]" : "text-[#959595]"
                  }`}
                >
                  {formatDateLabel(date)}
                </span>
              </button>

              {isCalendarOpen && (
                <div
                  className="absolute z-50 mt-[10px] rounded-[10px] border bg-background p-[10px] shadow-xl"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={handleDateSelect}
                    className="rounded-[10px] border shadow-sm"
                    captionLayout="dropdown"
                  />
                </div>
              )}
            </div>
          </div>

          <div>
            <p className="font-bold text-[22px] mb-[20px]">일정 리스트</p>
            <div className="grid grid-cols-2 gap-[20px] h-[380px] overflow-y-auto pr-1">
              {places.map((p) => (
                <div
                  key={p.id}
                  className="h-[80px] flex gap-[10px] rounded-[10px] border border-[#959595] bg-white p-[10px]"
                >
                  <div className="h-[60px] w-[60px] shrink-0 rounded-[10px] bg-neutral-200" />
                  <div className="min-w-0">
                    <div className="font-medium text-[16px] mb-[10px] truncate">
                      {p.title}
                    </div>
                    {p.subtitle && (
                      <div className="text-[14px] text-neutral-600 truncate">
                        {p.subtitle}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* right */}
        <div className="ml-[40px]">
          <p className="font-bold text-[22px] pb-[20px]">사진 추가하기</p>

          <div
            role="button"
            tabIndex={0}
            onClick={handlePick}
            onKeyDown={(e) =>
              (e.key === "Enter" || e.key === " ") && handlePick()
            }
            className="w-[710px] h-[520px] rounded-[10px] border border-dashed border-[#646464] p-[20px] overflow-y-auto cursor-pointer"
          >
            {images.length === 0 ? (
              <div className="flex h-full items-center justify-center">
                <p className="text-[18px] text-[#959595]">
                  사진을 추가해주세요.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-3">
                {images.map((src, idx) => (
                  <div
                    key={idx}
                    className="relative h-[200px] w-[200px] overflow-hidden rounded-[10px]"
                  >
                    <img
                      src={src}
                      alt={`업로드 이미지 ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeAt(idx);
                      }}
                      aria-label="삭제"
                      className="absolute right-1 top-1 h-7 w-7 rounded-full bg-black/60 text-white cursor-pointer"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
          />
        </div>
      </div>
    </form>
  );
}
