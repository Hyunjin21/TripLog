"use client";

import * as React from "react";
import { Calendar } from "@/components/ui/calendar";

type CreateTripProps = {
  onCreate: (params: { title: string; date: Date }) => Promise<void> | void;
};

export default function CreateTrip({ onCreate }: CreateTripProps) {
  const [title, setTitle] = React.useState("");
  const [date, setDate] = React.useState<Date | undefined>(undefined);
  const [isCalendarOpen, setIsCalendarOpen] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const formatDateLabel = (d?: Date) => {
    if (!d) return "여행 일정을 입력해주세요";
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

  const handleCreateClick = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (!title.trim()) {
      alert("여행 제목을 입력해주세요.");
      return;
    }
    if (!date) {
      alert("여행 일정을 선택해주세요.");
      return;
    }

    try {
      setIsSubmitting(true);
      await onCreate({ title: title.trim(), date });
      setTitle("");
      setDate(undefined);
    } catch (err: any) {
      console.error(err);
      alert(err.message ?? "여행 생성 중 오류가 발생했어요.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      className="flex items-center justify-center py-[120px]"
      onClick={() => setIsCalendarOpen(false)}
    >
      <div className="w-full max-w-[660px] text-center">
        <p className="mb-[20px] text-[32px] font-bold text-white">
          새로운 여행 만들기
        </p>

        <div className="mx-auto flex w-full max-w-[660px] flex-col gap-[20px]">
          {/* 제목 입력 */}
          <div className="h-[52px] w-full rounded-full border border-white text-[22px]">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="여행 제목을 입력해주세요"
              className="h-full w-full rounded-full bg-transparent text-center text-white outline-none placeholder:text-white"
              onClick={(e) => e.stopPropagation()}
            />
          </div>

          {/* 날짜 선택 */}
          <div className="relative w-full">
            <button
              type="button"
              className="h-[52px] w-full rounded-full border border-white text-white text-[22px]"
              onClick={(e) => {
                e.stopPropagation();
                setIsCalendarOpen((prev) => !prev);
              }}
              disabled={isSubmitting}
            >
              {formatDateLabel(date)}
            </button>

            {isCalendarOpen && (
              <div
                className="absolute left-1/2 z-50 mt-[10px] -translate-x-1/2 rounded-[10px] border bg-background p-[10px] shadow-xl"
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

          {/* 생성 버튼 */}
          <button
            className="h-[52px] w-full rounded-full bg-primary text-white text-[22px] disabled:opacity-60"
            onClick={handleCreateClick}
            disabled={isSubmitting}
          >
            {isSubmitting ? "생성 중..." : "새로운 여행 만들기"}
          </button>
        </div>
      </div>
    </section>
  );
}
