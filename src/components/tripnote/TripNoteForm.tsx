"use client";

import * as React from "react";

type Place = { id: string; title: string; subtitle?: string; selected?: boolean };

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

export default function TripNoteForm() {
  const [places] = React.useState<Place[]>(MOCK_PLACES);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    alert("API 미연결");
  };

  return (
    <form onSubmit={onSubmit} className="p-[40px]">
      <div className="flex">
        {/* left */}
        <div>
          <div className="mb-[40px]">
            <p className="font-bold text-[22px] pb-[20px]">날짜</p>
            <button
              className="w-[710px] h-[52px] border rounded-[10px] border-[#646464] flex items-center"
            >
              <span className="pl-[20px] font-normal text-[18px] text-[#959595]">날짜를 선택해주세요</span>
            </button>
          </div>
          <div>
            <p className="font-bold text-[22px] mb-[20px]">일정 리스트</p>
            <div className="grid grid-cols-2 gap-[20px] h-[380px] overflow-y-auto">
             {places.map((p) => (
              <div
                key={p.id}
                className="h-[80px] flex gap-[10px] rounded-[10px] border border-[#959595] bg-white p-[10px]"
              >
                 <div className="h-[60px] w-[60px] shrink-0 rounded-[10px] bg-neutral-200" />
                 <div>
                   <div className="font-medium text-[16px] mb-[10px]">{p.title}</div>
                   {p.subtitle && (
                    <div className="text-[14px]">{p.subtitle}</div>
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
          <div className="flex h-[520px] w-[710px] items-center justify-center rounded-[10px] border border-dashed border-[#646464]">
             <p className="text-[18px] text-[#959595]">
               사진을 추가해주세요. (최대 10장)
             </p>
           </div>
        </div>
      </div>
    </form>
  );
}
