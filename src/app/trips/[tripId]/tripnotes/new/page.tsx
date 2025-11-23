"use client";

import * as React from "react";
import { useParams, useSearchParams } from "next/navigation";
import TripNoteForm from "@/components/tripnote/TripNoteForm";
import TripNoteModal from "@/components/tripnote/TripNoteModal";
import { apiGet, apiPost } from "@/lib/apiClient";

// 타입 정의
type PlaceForForm = {
  id: string;
  name: string;
  category?: string;
  address: string;
  imageUrl?: string;
};

type Schedule = {
  scheduleId: number;
  travelDate: string;
  place: {
    placeId: string;
    kakaoPlaceId: string;
    name: string;
    category: string;
    address: string;
    lat: number;
    lng: number;
    imageUrl?: string;
    phone?: string;
  };
};

function formatDateLabel(dateStr?: string) {
  if (!dateStr) return "";
  const [y, m, d] = dateStr.split("-");
  return `${y}.${m}.${d}`;
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = reader.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// 이미지 리사이즈
async function compressImage(
  file: File,
  maxWidth = 1600,
  maxHeight = 1600,
  quality = 0.8
): Promise<File> {
  const img = await loadImage(file);

  const ratio = Math.min(
    maxWidth / img.width,
    maxHeight / img.height,
    1 // 원본이 더 작으면 그대로
  );

  const targetWidth = Math.round(img.width * ratio);
  const targetHeight = Math.round(img.height * ratio);

  const canvas = document.createElement("canvas");
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas context를 가져올 수 없습니다.");

  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

  const blob: Blob | null = await new Promise((resolve) =>
    canvas.toBlob(
      (b) => resolve(b),
      "image/jpeg",
      quality
    )
  );

  if (!blob) throw new Error("이미지 압축에 실패했습니다.");

  return new File([blob], file.name.replace(/\.\w+$/, ".jpg"), {
    type: "image/jpeg",
  });
}

// 오늘의 트립노트 생성페이지
export default function TripnoteNewPage() {
  const params = useParams<{ tripId: string }>();
  const tripId = params.tripId;

  const searchParams = useSearchParams();
  const dateParam = searchParams.get("date") ?? undefined; 

  const [open, setOpen] = React.useState(false);
  const [modalImages, setModalImages] = React.useState<string[]>([]);
  const [modalTitle, setModalTitle] = React.useState<string>("오늘의 트립노트");
  const [modalDateText, setModalDateText] = React.useState<string>("");
  const [modalContent, setModalContent] = React.useState<string>("");

  const [places, setPlaces] = React.useState<PlaceForForm[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [tripDate, setTripDate] = React.useState<string | undefined>(undefined);

  const [generating, setGenerating] = React.useState(false);
  const generatingRef = React.useRef(false);

  // 일정 목록 조회
  const fetchSchedules = React.useCallback(async () => {
    if (!tripId) return;

    try {
      setLoading(true);
      setError(null);

      const qs = new URLSearchParams();
      if (dateParam) qs.set("travelDate", dateParam);

      const queryString = qs.toString();
      const path = `/api/trips/${tripId}/schedules${
        queryString ? `?${queryString}` : ""
      }`;

      console.log("[TripnoteNewPage] GET", path);

      const data = (await apiGet(path)) as Schedule[];

      if (data.length > 0) {
        setTripDate(data[0].travelDate);
      } else {
        setTripDate(dateParam);
      }

      const mapped: PlaceForForm[] = data.map((s) => ({
        id: String(s.scheduleId),
        name: s.place.name,
        category: s.place.category,
        address: s.place.address,
        imageUrl: s.place.imageUrl,
      }));

      setPlaces(mapped);
    } catch (e: any) {
      const msg = e?.message as string | undefined;
      console.error("[TripnoteNewPage] GET schedules error:", e);

      if (typeof msg === "string" && msg.includes("로그인이 필요합니다")) {
        setError("로그인 후 이용 가능한 기능입니다.");
        setPlaces([]);
        setTripDate(undefined);
        setLoading(false);
        return;
      }

      if (msg === "API 오류: 404") {
        setError("해당 여행의 일정을 찾을 수 없어요.");
        setPlaces([]);
        setTripDate(dateParam);
      } else {
        setError(msg ?? "일정을 불러오지 못했습니다.");
      }
    } finally {
      setLoading(false);
    }
  }, [tripId, dateParam]);

  React.useEffect(() => {
    if (tripId) {
      fetchSchedules();
    } else {
      setLoading(false);
    }
  }, [tripId, fetchSchedules]);

  // 오늘의 트립노트 생성 버튼 클릭
  const handleGenerate = React.useCallback(
    async (files: File[]) => {
      // 중복 클릭 방지
      if (generatingRef.current) {
        console.log("[handleGenerate] 이미 실행 중인 요청이 있어 무시");
        return;
      }

      if (!tripId) {
        alert("여행 정보(tripId)를 찾을 수 없습니다.");
        return;
      }

      try {
        generatingRef.current = true;
        setGenerating(true);
        setError(null);

        console.log("[handleGenerate] files.length =", files.length);
        console.log(
          "[handleGenerate] files =",
          files.map((f) => `${f.name} (${f.size}, ${f.lastModified})`)
        );

        // 트립노트 초안 생성
        const draft = await apiPost(
          `/api/trip-notes/draft?tripId=${Number(tripId)}`
        );
        console.log("[handleGenerate] draft response =", draft);

        const noteId: number =
          draft.noteId ?? draft.tripnoteId ?? draft.id;

        if (!noteId) {
          throw new Error("트립노트 ID를 가져오지 못했습니다.");
        }

        const draftTravelDate: string | undefined =
          draft.travelDate ?? tripDate;

        // 사진 업로드
        let imageUrls: string[] = [];

        // 중복 제거 + 최대 9장 제한
        const uniqueFiles = Array.from(
          new Map(
            files.map((f) => [`${f.name}-${f.size}-${f.lastModified}`, f])
          ).values()
        );
        const limitedFiles = uniqueFiles.slice(0, 9);

        console.log(
          "[handleGenerate] uniqueFiles.length =",
          uniqueFiles.length,
          "limitedFiles.length =",
          limitedFiles.length
        );

        if (limitedFiles.length > 0) {
          // 클라이언트 이미지 압축
          const compressedFiles = await Promise.all(
            limitedFiles.map((file) => compressImage(file, 1600, 1600, 0.8))
          );

          const formData = new FormData();
          compressedFiles.forEach((file, idx) => {
            console.log(
              "[handleGenerate] append compressed file",
              idx,
              file.name,
              file.size
            );
            formData.append("files", file);
          });

          const uploadRes = await fetch(
            `/api/trip-notes/${noteId}/photos`,
            {
              method: "POST",
              body: formData,
              credentials: "include",
            }
          );

          if (!uploadRes.ok) {
            const txt = await uploadRes.text();
            console.error("사진 업로드 실패:", txt);
            throw new Error("사진 업로드에 실패했어요.");
          }

          const uploadData = await uploadRes.json();
          console.log("[handleGenerate] uploadData (raw) =", uploadData);

          const photos = uploadData.photos as
            | {
                photoId?: number;
                originalUrl: string;
                thumbUrl?: string;
                thumbUrl320?: string;
                detailUrl?: string;
                detailUrl1024?: string;
                coverUrl1200?: string;
              }[]
            | undefined;

          if (!photos) {
            console.warn(
              "[handleGenerate] uploadData.photos 가 없습니다.",
              uploadData
            );
          } else {
            console.log(
              "[handleGenerate] photos.length =",
              photos.length
            );
            console.log(
              "[handleGenerate] photoIds =",
              photos.map((p) => p.photoId)
            );

            const flattenedUrls = photos
              .map((p) => {
                return (
                  p.thumbUrl ||
                  p.thumbUrl320 ||
                  p.detailUrl ||
                  p.detailUrl1024 ||
                  p.coverUrl1200 ||
                  p.originalUrl
                );
              })
              .filter(Boolean) as string[];

            console.log(
              "[handleGenerate] flattened urls =",
              flattenedUrls
            );

            imageUrls = Array.from(new Set(flattenedUrls));
            console.log(
              "[handleGenerate] deduped imageUrls =",
              imageUrls
            );
          }
        }

        // AI 본문 생성 요청
        const ai = await apiPost(
          `/api/trip-notes/${noteId}/ai?noteId=${noteId}`
        );
        console.log("[handleGenerate] ai response =", ai);

        const travelDate: string | undefined =
          ai.travelDate ?? draftTravelDate;

        const title: string =
          ai.tripTitle ||
          (travelDate ? formatDateLabel(travelDate) : "") ||
          "오늘의 트립노트";

        const content: string =
          ai.content || "AI가 생성한 여행 일지입니다.";

        setModalTitle(title);
        setModalDateText(
          travelDate ? formatDateLabel(travelDate) : ""
        );
        setModalContent(content);
        setModalImages(imageUrls);
        setOpen(true);
      } catch (e: any) {
        console.error("[TripnoteNewPage] draft/AI/사진 처리 오류:", e);
        const msg =
          e?.message ?? "트립노트 생성 중 오류가 발생했습니다.";
        setError(msg);
        alert(msg);
      } finally {
        generatingRef.current = false;
        setGenerating(false);
      }
    },
    [tripId, tripDate]
  );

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
            <p className="text-white font-bold text-[32px] mb-[20px]">
              오늘의 트립노트 생성하기
            </p>
            <p className="text-white font-bold text-[22px]">
              여행의 추억을 기록해보세요
            </p>
          </div>
        </div>
      </div>

      {/* 본문 영역 */}
      <div className="my-[100px] px-4">
        {/* 폼 박스 */}
        <div className="max-w-[1540px] w-full mx-auto mb-[20px] border rounded-[10px] border-[#959595]">
          {error && (
            <div className="p-4 text-red-500 text-sm border-b border-red-200 whitespace-pre-line">
              {error}
            </div>
          )}
          {loading ? (
            <div className="h-[400px] flex items-center justify-center">
              <p className="text-[16px] text-[#959595]">
                일정을 불러오는 중입니다...
              </p>
            </div>
          ) : (
            <TripNoteForm
              onGenerate={handleGenerate}
              date={tripDate}
              places={places}
              generating={generating}
            />
          )}
        </div>

        {/* 생성 버튼 */}
        <div className="max-w-[1540px] w-full mx-auto flex justify-end mt-4">
          <button
            form="tripnote-form"
            type="submit"
            className="w-full sm:w-[320px] h-[52px] text-white bg-primary font-normal text-[16px] rounded-[10px] cursor-pointer disabled:opacity-60"
            disabled={loading || generating || !!error}
          >
            {generating
              ? "트립노트를 생성하는 중입니다..."
              : "오늘의 트립노트 생성하기"}
          </button>
        </div>
      </div>

      {/* Modal */}
      <TripNoteModal
        open={open}
        onClose={() => setOpen(false)}
        images={modalImages}
        title={modalTitle}
        dateText={modalDateText}
        content={modalContent}
      />
    </section>
  );
}
