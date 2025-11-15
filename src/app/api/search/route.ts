// app/api/search/route.ts (Next.js App Router)
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q")?.trim();
    if (!q) {
      return NextResponse.json({ error: "missing q" }, { status: 400 });
    }

    const REST_KEY = process.env.KAKAO_REST_API_KEY;
    if (!REST_KEY) {
      return NextResponse.json({ error: "KAKAO_REST_API_KEY not set" }, { status: 500 });
    }

    const kakaoRes = await fetch(
      `https://dapi.kakao.com/v2/local/search/keyword.json?query=${encodeURIComponent(q)}&page=1&size=15`,
      {
        headers: { Authorization: `KakaoAK ${REST_KEY}` },
        // Next.js: 기본적으로 서버에서 호출 → CORS 문제 없음
        cache: "no-store",
      }
    );

    // Kakao 에러 패스스루
    if (!kakaoRes.ok) {
      const text = await kakaoRes.text();
      return new NextResponse(text, { status: kakaoRes.status });
    }

    const json = await kakaoRes.json();

    // 우리 Place 스키마에 맞춰 최소 변환
    const items = Array.isArray(json?.documents) ? json.documents : [];
    const mapped = items.map((d: any, i: number) => ({
      id: d.id ?? String(i),
      name: d.place_name,
      address: d.road_address_name || d.address_name,
      category: d.category_name?.split(" > ")[0],
      // Kakao REST도 x=lng, y=lat
      lat: parseFloat(d.y),
      lng: parseFloat(d.x),
    }));

    return NextResponse.json(mapped, { status: 200 });
  } catch (err) {
    console.error("[/api/search] error:", err);
    return NextResponse.json({ error: "internal error" }, { status: 500 });
  }
}
