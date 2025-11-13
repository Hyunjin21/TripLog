import TripNoteCard from "@/components/tripnote/TripNoteCard";

const MOCK = Array.from({ length: 6 }).map((_, i) => ({
  id: `${i + 1}`,
  title: "2025.11.04",
  summary:
    "2025년 11월 4일, 서울의 역사를 거닐다. 경복궁의 웅장함부터 국립현대미술관, 북촌 한옥마을의 정취까지 함께한 하루였습니다.",
  coverUrl: "", // /images/cover-1.jpg 같은 경로로 교체
}));

export default function TripnotesPage() {
  return (
    <section>
      {/* Hero */}
      <div className="relative h-[440px]">
        <img 
          src="/images/HeroImage.png"
          className="w-full h-full object-cover bg-center"  
        />
        <div className="absolute inset-0 bg-black/50">
          <div className="relative h-full z-10 flex flex-col items-center justify-center">
            <p className="text-white font-bold text-[32px] mb-[20px]">트립노트 모아보기</p>
            <p className="text-white font-bold text-[22px]">여행의 추억을 다시 살펴보세요</p>
          </div>
        </div>
      </div>

      {/* List */}
      <div className="my-[100px]">
        <div className="w-[430px] md:w-[900px] lg:w-[1370px] mx-auto grid grid-cols-1 gap-[40px] md:grid-cols-2 lg:grid-cols-3">
          {MOCK.map((n) => (
            <TripNoteCard key={n.id} {...n} />
          ))}
        </div>
      </div>
    </section>
  );
}
