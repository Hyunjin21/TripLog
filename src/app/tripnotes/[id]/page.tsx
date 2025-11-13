import Link from "next/link";
import Image from "next/image";

// React 18/19 모두 호환: Promise/값 모두 허용
type Params = { id: string };
type MaybePromise<T> = T | Promise<T>;
type PageProps = { params: MaybePromise<Params> };

// 임시 데이터
const MOCK = {
  title: "오늘의 트립노트",
  dateText: "2025.11.04",
  summary:
    "2025년 11월 2일, 서울의 역사를 거닐다.\n경복궁의 웅장함부터 국립현대미술관,\n북촌 한옥마을의 정취까지 함께한 하루였습니다.",
  images: Array.from({ length: 6 }, () => "/images/BackgroundImage.png"),
};

export async function generateMetadata({ params }: { params: MaybePromise<Params> }) {
  const { id } = await Promise.resolve(params);
  return { title: `TripNote ${id}` };
}

export default async function TripnoteDetailPage({ params }: PageProps) {
  const { id } = await Promise.resolve(params); 
  const { title, dateText, summary, images } = MOCK;
  const [first, ...rest] = images;

  return (
    <section className="relative">
      {/* 배경 */}
      <div className="fixed inset-0 -z-10">
        <Image
          src="/images/BackgroundImage.png"
          alt=""
          fill
          priority
          className="object-cover"
        />
        <div className="absolute inset-0 bg-black/50" />
      </div>

      {/* 모달 */}
      <div
        className="fixed inset-0 z-[50] flex items-center justify-center p-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="tripnote-dialog-title"
      >
        <div className="relative z-10 w-full max-w-[750px] rounded-[10px] bg-white p-[24px] md:p-[40px] shadow-md">
          <div className="mb-[24px] md:mb-[40px] flex items-center">
            <div className="flex items-center gap-[12px] md:gap-[20px]">
              <Link
                href="/tripnotes"
                aria-label="목록으로 이동"
                className="flex items-center gap-2 text-[18px] text-neutral-700 hover:underline"
              >
                <Image src="/icons/BeforeIcon.svg" alt="" width={24} height={24} />
              </Link>
              <p id="tripnote-dialog-title" className="font-bold text-[24px] md:text-[32px]">
                날짜
              </p>
              <span className="font-bold text-[18px] md:text-[22px]">{dateText}</span>
            </div>
          </div>

          <div className="mb-[24px] md:mb-[40px] w-full overflow-x-auto [-webkit-overflow-scrolling:touch]">
            <div className="flex w-max gap-[12px] md:gap-[20px] pr-[12px] md:pr-[20px]">
              <div className="aspect-square w-[220px] md:w-[300px] shrink-0 overflow-hidden rounded-[10px]">
                {first && (
                  <Image
                    src={first}
                    alt="대표 이미지"
                    width={600}
                    height={600}
                    className="h-full w-full object-cover"
                  />
                )}
              </div>
              <div className="grid grid-flow-col grid-rows-2 gap-[12px] md:gap-[20px]">
                {rest.map((src, i) => (
                  <div
                    key={i}
                    className="aspect-square w-[100px] md:w-[140px] shrink-0 overflow-hidden rounded-[10px]"
                  >
                    <Image
                      src={src}
                      alt={`추가 이미지 ${i + 1}`}
                      width={400}
                      height={400}
                      className="h-full w-full object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          <p className="mb-[12px] md:mb-[20px] font-bold text-[24px] md:text-[32px]">
            {title}
          </p>
          <p className="mb-[24px] md:mb-[40px] whitespace-pre-line text-[18px] md:text-[22px]">
            {summary}
          </p>

          {/* 공유 */}
          <div className="flex justify-end">
            <button
              type="button"
              className="flex cursor-pointer items-center gap-[6px]"
              // onClick={() => ... 카카오 공유 연결}
            >
              <Image src="/icons/ShareIcon.svg" alt="" width={20} height={20} />
              <span className="font-medium text-[14px]">공유하기</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
