// app/api/place-thumbnail/route.ts
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q");
  if (!q) return NextResponse.json({ error: "missing q" }, { status: 400 });

  const res = await fetch("https://dapi.kakao.com/v2/search/image?size=1&sort=recency&query=" + encodeURIComponent(q), {
    headers: { Authorization: `KakaoAK ${process.env.KAKAO_REST_API_KEY!}` },
    // 서버에서 호출하므로 CORS/키 안전
  });

  if (!res.ok) return NextResponse.json({ error: "kakao error" }, { status: 500 });
  const data = await res.json();
  const doc = data.documents?.[0];
  return NextResponse.json({
    thumbnailUrl: doc?.thumbnail_url ?? doc?.image_url ?? null,
    source: doc?.display_sitename ?? null, // 출처표기용(선택)
  });
}
