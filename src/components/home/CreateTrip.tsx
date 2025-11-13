"use client";

import * as React from "react";

export default function CreateTrip() {
  const [title, setTitle] = React.useState("여행 제목을 입력해주세요");
  const [range] = React.useState("여행 일정을 입력해주세요");

  const onCreate = () => {
    alert("UI 목업입니다. (여행 생성 API 미연결)");
  };

  return (
    <section className="flex items-center justify-center py-[120px]">
      <div className="w-full max-w-[660px] text-center">
        <p className="mb-[20px] text-[32px] font-bold text-white">
          새로운 여행 만들기
        </p>

        <div className="mx-auto flex w-full max-w-[660px] flex-col gap-[20px]">
          <div className="h-[52px] w-full rounded-full border border-white text-[22px]">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="여행 제목을 입력해주세요"
              className="h-full w-full rounded-full bg-transparent px-6 text-center text-white outline-none placeholder:text-white/70"
            />
          </div>

          <button
            type="button"
            className="h-[52px] w-full rounded-full border border-white text-white text-[22px]"
            onClick={() => alert("캘린더 UI는 추후 연결 예정")}
          >
            {range}
          </button>

          <button
            className="h-[52px] w-full rounded-full bg-primary text-white text-[22px]"
            onClick={onCreate}
          >
            새로운 여행 만들기
          </button>
        </div>
      </div>
    </section>
  );
}
