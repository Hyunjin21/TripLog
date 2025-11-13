import Link from "next/link";

type Props = {
  id: string;
  title: string;
  date: string;
  cover: string;
};

export default function TripCard({ id, title, date, cover }: Props) {
  return (
    <Link
      href={`/tripnotes/${id}/map`}
      className="group relative h-[250px] w-[400px] shrink-0 overflow-hidden rounded-[30px] shadow"
    >
      <img
        src={cover}
        alt=""
        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
      <div className="absolute inset-0 flex flex-col items-center justify-center text-white">
        <p className="text-[32px] font-bold">{title}</p>
        <p className="mt-[20px] text-[22px] font-medium">{date}</p>
      </div>
    </Link>
  );
}
