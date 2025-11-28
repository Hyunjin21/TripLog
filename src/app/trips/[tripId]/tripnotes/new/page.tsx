"use client";

import * as React from "react";
import { useParams, useSearchParams } from "next/navigation";
import TripNoteForm from "@/components/tripnote/TripNoteForm";
import TripNoteModal from "@/components/tripnote/TripNoteModal";
import LoadingOverlay from "@/components/tripnote/LoadingOverlay";
import { apiGet, apiPost } from "@/lib/apiClient";

// 타입 및 유틸 함수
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

type TripDetail = {
  tripId: number;
  title: string;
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

async function compressImage(
  file: File,
  maxWidth = 1600,
  maxHeight = 1600,
  quality = 0.8
): Promise<File> {
  const img = await loadImage(file);
  const ratio = Math.min(maxWidth / img.width, maxHeight / img.height, 1);
  const targetWidth = Math.round(img.width * ratio);
  const targetHeight = Math.round(img.height * ratio);

  const canvas = document.createElement("canvas");
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas context를 가져올 수 없습니다.");

  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

  const blob: Blob | null = await new Promise((resolve) =>
    canvas.toBlob((b) => resolve(b), "image/jpeg", quality)
  );

  if (!blob) throw new Error("이미지 압축에 실패했습니다.");

  return new File([blob], file.name.replace(/\.\w+$/, ".jpg"), {
    type: "image/jpeg",
  });
}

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

  const [noteTitle, setNoteTitle] =
    React.useState<string>("오늘의 트립노트");

  // 일정 목록 조회
  const fetchSchedules = React.useCallback(async () => {
    if (!tripId) {
      setLoading(false);
      return;
    }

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

  // 여행 제목 조회
  const fetchTripTitle = React.useCallback(async () => {
    if (!tripId) return;

    try {
      const data = (await apiGet(
        `/api/trips/${tripId}`,
      )) as TripDetail;

      if (data && data.title) {
        setNoteTitle(data.title);
      }
    } catch (e) {
      console.error("[TripnoteNewPage] GET trip title error:", e);
    }
  }, [tripId]);

  React.useEffect(() => {
    if (tripId) {
      fetchSchedules();
      fetchTripTitle(); 
    } else {
      setLoading(false);
    }
  }, [tripId, fetchSchedules, fetchTripTitle]);

  // 트립노트 생성
  const handleGenerate = React.useCallback(
    async (files: File[]) => {
      if (generatingRef.current) return;

      const numericTripId = Number(tripId);
      if (!tripId || Number.isNaN(numericTripId)) {
        alert("여행 정보(tripId)가 올바르지 않습니다. 다시 시도해 주세요.");
        return;
      }

      try {
        generatingRef.current = true;
        setGenerating(true);
        setError(null);

        console.log("[handleGenerate] files.length =", files.length);

        // 트립노트 초안 생성
        const draft = await apiPost(
          `/api/trip-notes/draft?tripId=${numericTripId}`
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

        const uniqueFiles = Array.from(
          new Map(
            files.map((f) => [`${f.name}-${f.size}-${f.lastModified}`, f])
          ).values()
        );
        const limitedFiles = uniqueFiles.slice(0, 9);

        if (limitedFiles.length > 0) {
          const compressedFiles = await Promise.all(
            limitedFiles.map((file) => compressImage(file, 1600, 1600, 0.8))
          );

          const formData = new FormData();
          compressedFiles.forEach((file) => formData.append("files", file));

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
          const photos = uploadData.photos;

          if (photos) {
            const flattenedUrls = photos
              .map(
                (p: any) =>
                  p.thumbUrl ||
                  p.thumbUrl320 ||
                  p.detailUrl ||
                  p.detailUrl1024 ||
                  p.coverUrl1200 ||
                  p.originalUrl
              )
              .filter(Boolean) as string[];

            imageUrls = Array.from(new Set(flattenedUrls));
          }
        }

        // AI 본문 생성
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

        // 모달 + 폼 제목 동시에 업데이트
        setModalTitle(title);
        setNoteTitle(title);

        setModalDateText(travelDate ? formatDateLabel(travelDate) : "");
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
    <section className="relative pb-20">
      {/* Hero */}
      <div className="relative h-[280px] md:h-[400px]">
        <img
          src="/images/HeroImage.png"
          alt="TripLog hero"
          className="h-full w-full object-cover bg-center"
        />
        <div className="absolute inset-0 bg-black/40" />
        <div className="absolute inset-0 z-10 flex h-full flex-col items-center justify-center px-4 text-center">
          <p className="mb-2 text-2xl font-bold text-white drop-shadow-md md:mb-4 md:text-4xl">
            오늘의 트립노트 만들기
          </p>
          <p className="text-sm font-medium text-white/90 md:text-xl">
            여행의 추억을 AI와 함께 기록해보세요
          </p>
        </div>
      </div>

      {/* 본문 카드 */}
      <div className="relative z-10 mx-auto -mt-10 max-w-[1280px] px-4 md:-mt-20">
        <div className="overflow-hidden rounded-[20px] bg-white shadow-xl ring-1 ring-black/5">
          {/* 상단 헤더 바 */}
          <div className="border-b border-gray-100 bg-gray-50 px-6 py-4 md:px-10">
            <p className="text-sm text-gray-700 md:text-base">
              사진을 선택하고, 오늘의 트립노트를 만들어 보세요
            </p>
          </div>

          {/* 폼 영역 */}
          <div className="p-6 md:p-10">
            {error && (
              <div className="mb-6 rounded-[10px] border border-red-100 bg-red-50 p-4 text-center text-sm text-red-500 whitespace-pre-line">
                {error}
              </div>
            )}

            {loading ? (
              <div className="flex h-[300px] flex-col items-center justify-center gap-3 text-gray-400">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#008CFF] border-t-transparent" />
                <p>일정을 불러오고 있어요...</p>
              </div>
            ) : (
              <div className="space-y-8">
                <TripNoteForm
                  onGenerate={handleGenerate}
                  date={tripDate}
                  places={places}
                  generating={generating}
                  title={noteTitle} 
                />
              </div>
            )}
          </div>

          {/* 하단 버튼 영역 */}
          <div className="border-t border-gray-100 bg-gray-50 p-6 md:px-10 md:py-6">
            <button
              form="tripnote-form"
              type="submit"
              disabled={loading || generating || !!error}
              className={`
                flex w-full items-center justify-center rounded-[10px] bg-[#008CFF] py-4 text-base font-bold text-white shadow-md transition-all
                hover:bg-[#0070CC] active:scale-[0.99]
                disabled:cursor-not-allowed disabled:bg-gray-300 disabled:shadow-none
              `}
            >
              {generating ? (
                <>
                  <svg
                    className="mr-3 h-5 w-5 animate-spin text-white"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  트립노트 생성 중...
                </>
              ) : (
                "오늘의 트립노트 만들기"
              )}
            </button>
            <p className="mt-3 text-center text-xs text-gray-400">
              최대 9장의 사진을 업로드할 수 있어요.
            </p>
          </div>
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

      <LoadingOverlay open={generating} />
    </section>
  );
}
