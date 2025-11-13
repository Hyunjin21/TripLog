import Link from "next/link";

type PageProps = { params: { id: string } };

// 임시 데이터
const MOCK = {
  title: "오늘의 트립노트",
  dateText: "2025.11.04",
  summary:
    "2025년 11월 2일, 서울의 역사를 거닐다.\n경복궁의 웅장함부터 국립현대미술관,\n북촌 한옥마을의 정취까지 함께한 하루였습니다.",
  images: Array.from({ length: 6 }, () => "/images/BackgroundImage.png"),
};

export default function TripnoteDetailPage({ params }: PageProps) {
  const { title, dateText, summary, images } = MOCK;
  const [first, ...rest] = images;

  return (
    <section className="relative">
      <div className="fixed inset-0 -z-10">
        <img
          src="/images/BackgroundImage.png"
          alt=""
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-black/50" />
      </div>

      <div
        className="fixed inset-0 z-[50] flex items-center justify-center"
        role="dialog"
        aria-modal="true"
        aria-label="AI 트립노트 미리보기"
      >
      <div className="relative z-10 w-[750px] rounded-[10px] bg-white p-[40px] shadow-md">
        <div className="flex items-center mb-[40px]">
          <div className="flex items-center gap-[20px]">
            <Link
              href="/tripnotes"
              className="flex items-center gap-2 text-[18px] text-neutral-700 hover:underline"
            >
              <img src="/icons/BeforeIcon.svg"/>
            </Link>
            <p className="font-bold text-[32px]">날짜</p>
            <span className="font-bold text-[22px]">{dateText}</span>
          </div>
        </div>

        <div className="mb-[40px] w-[670px] overflow-x-auto [-webkit-overflow-scrolling:touch]">
          <div className="flex w-max gap-[20px] pr-[20px]">
            <div className="aspect-square w-[300px] shrink-0 overflow-hidden rounded-[10px]">
              {first && (
              <img src={first} alt="대표 이미지" className="h-full w-full object-cover" />
              )}
            </div>
            <div className="grid grid-flow-col grid-rows-2 gap-[20px]">
              {rest.map((src, i) => (
              <div
                key={i}
                className="aspect-square w-[140px] shrink-0 overflow-hidden rounded-[10px]"
              >
                <img src={src} alt={`추가 이미지 ${i + 1}`} className="h-full w-full object-cover" />
              </div>
              ))}
            </div>
          </div>
        </div>

        <p className="mb-[20px] font-bold text-[32px]">{title}</p>
        <p className="mb-[40px] whitespace-pre-line text-[22px]">
          {summary}
        </p>

        {/* 공유 */}
        <div className="flex justify-end">
          <button
            type="button"
            className="flex items-center gap-[5px] cursor-pointer"
            // onClick={() => ... 카카오 공유 추후 연결}
          >
            <img src="/icons/ShareIcon.svg" alt="" />
            <p className="font-medium text-[14px]">공유하기</p>
          </button>
        </div>
      </div>
    </div>
    </section>
  );
}
