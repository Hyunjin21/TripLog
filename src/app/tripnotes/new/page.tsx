"use client";

import * as React from "react";
import TripNoteForm from "@/components/tripnote/TripNoteForm";
import TripNoteModal from "@/components/tripnote/TripNoteModal";

export default function Page() {
  const [open, setOpen] = React.useState(false);
  const [images, setImages] = React.useState<string[]>([]);

  const handleGenerated = (imgs: string[]) => {
    setImages(imgs);
    setOpen(true);
  };

  return (
    <section>
      <div className="relative h-[440px]">
        <img src="/images/HeroImage.png" className="w-full h-full object-cover bg-center" />
        <div className="absolute inset-0 bg-black/50">
          <div className="relative h-full z-10 flex flex-col items-center justify-center">
            <p className="text-white font-bold text-[32px] mb-[20px]">오늘의 트립노트 생성하기</p>
            <p className="text-white font-bold text-[22px]">여행의 추억을 기록해보세요</p>
          </div>
        </div>
      </div>

      <div className="my-[100px]">
        <div className="w-[1540px] mx-auto mb-[20px] border rounded-[10px] border-[#959595]">
          <TripNoteForm onGenerate={handleGenerated} />
        </div>

        <div className="w-[1540px] mx-auto flex justify-end">
          <button
            form="tripnote-form"
            type="submit"
            className="w-[320px] h-[52px] text-white bg-primary font-normal text-[16px] rounded-[10px] cursor-pointer"
          >
            오늘의 트립노트 생성하기
          </button>
        </div>
      </div>

      {/* Modal */}
      <TripNoteModal open={open} onClose={() => setOpen(false)} images={images} />
    </section>
  );
}
