"use client";

import * as React from "react";
import { Calendar } from "@/components/ui/calendar";
import AlertModal from "@/components/common/AlertModal";

type CreateTripProps = {
  onCreate: (params: { title: string; date: Date }) => Promise<void> | void;
};

// Alert 상태 타입
type AlertState = {
  open: boolean;
  type: "alert" | "confirm";
  title: string;
  desc: string;
  onConfirm?: () => void;
};

export default function CreateTrip({ onCreate }: CreateTripProps) {
  const [title, setTitle] = React.useState("");
  const [date, setDate] = React.useState<Date | undefined>(undefined);
  const [isCalendarOpen, setIsCalendarOpen] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  // 알림 모달 상태
  const [alertState, setAlertState] = React.useState<AlertState>({
    open: false,
    type: "alert",
    title: "",
    desc: "",
  });

  const showAlert = (title: string, desc: string) => {
    setAlertState({
      open: true,
      type: "alert",
      title,
      desc,
    });
  };

  const closeAlert = () => {
    setAlertState((prev) => ({ ...prev, open: false, onConfirm: undefined }));
  };

  const formatDateLabel = (d?: Date) => {
    if (!d) return "여행 날짜 선택";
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

    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
      showAlert("입력 필요", "여행 제목을 입력해주세요.");
      return;
    }
    if (!date) {
      showAlert("입력 필요", "여행 날짜를 선택해주세요.");
      return;
    }

    try {
      setIsSubmitting(true);
      await onCreate({ title: trimmedTitle, date });

      // 성공 시 입력 초기화
      setTitle("");
      setDate(undefined);
    } catch (err: any) {
      console.error(err);
      showAlert(
        "여행 생성 실패",
        err?.message ?? "여행 생성 중 오류가 발생했어요."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <section
        className="flex items-center justify-center py-[120px]"
        onClick={() => setIsCalendarOpen(false)}
      >
        <div className="w-full max-w-[660px] px-4 text-center">
          <p className="mb-[24px] text-[32px] font-bold text-white drop-shadow-md">
            새로운 여행 만들기
          </p>

          <div className="mx-auto flex w-full flex-col gap-[12px]">
            {/* 제목 입력 */}
            <div className="w-full">
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="여행 제목을 입력해주세요 (예: 우정 여행)"
                className="w-full rounded-[10px] border bg-white px-4 py-3 text-sm text-black shadow-sm outline-none
                           placeholder:text-gray-400 focus:ring-2 focus:ring-[#008CFF]"
                onClick={(e) => e.stopPropagation()}
                disabled={isSubmitting}
              />
            </div>

            <div className="flex w-full gap-[10px]">
              {/* 날짜 선택 버튼 */}
              <div className="relative flex-1">
                <button
                  type="button"
                  className={`flex w-full items-center justify-between rounded-[10px] border bg-white px-4 py-3 text-left text-sm shadow-sm outline-none
                             focus:ring-2 focus:ring-[#008CFF]
                             ${date ? "text-black" : "text-gray-400"}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsCalendarOpen((prev) => !prev);
                  }}
                  disabled={isSubmitting}
                >
                  <span>{formatDateLabel(date)}</span>
                  {/* 달력 아이콘 */}
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    className="text-gray-400"
                  >
                    <path
                      d="M19 4H5C3.89543 4 3 4.89543 3 6V20C3 21.1046 3.89543 22 5 22H19C20.1046 22 21 21.1046 21 20V6C21 4.89543 20.1046 4 19 4Z"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M16 2V6"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M8 2V6"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M3 10H21"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>

                {isCalendarOpen && (
                  <div
                    className="absolute left-0 top-full z-50 mt-2 w-full min-w-[360px] rounded-[10px] border bg-white p-4 shadow-xl"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Calendar
                      mode="single"
                      selected={date}
                      onSelect={handleDateSelect}
                      className="rounded-md border"
                    />
                  </div>
                )}
              </div>

              {/* 생성 버튼 */}
              <button
                className="w-[100px] shrink-0 rounded-[10px] bg-[#008CFF] text-sm font-bold text-white shadow-md transition-colors hover:bg-[#0070CC] disabled:opacity-60"
                onClick={handleCreateClick}
                disabled={isSubmitting}
              >
                {isSubmitting ? "생성..." : "만들기"}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 알림 모달 */}
      <AlertModal
        open={alertState.open}
        type={alertState.type}
        title={alertState.title}
        description={alertState.desc}
        onClose={closeAlert}
        onConfirm={alertState.onConfirm}
      />
    </>
  );
}
