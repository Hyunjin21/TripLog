import CreateTrip from "@/components/home/CreateTrip";
import TripCarousel from "@/components/home/TripCarousel";

export default function HomePage() {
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

      <CreateTrip />

      <div className="mx-auto w-full px-[50px]">
        <h2 className="mb-[40px] pl-[100px] text-white text-[32px] font-bold">
          구름이 님의 여행 일정
        </h2>
        <TripCarousel />
      </div>
    </section>
  );
}
