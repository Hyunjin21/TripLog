import { NextRequest, NextResponse } from "next/server";

const API_BASE_URL = process.env.BACKEND_BASE_URL;

export async function POST(req: NextRequest) {
    if (!API_BASE_URL) {
        return NextResponse.json(
            { message: "BACKEND_BASE_URL 가 설정되지 않았습니다." },
            { status: 500 }
        );
    }

    // { authorizationCode, redirectUri } 받기
    const body = await req.json();

    const backendRes = await fetch(
        `${API_BASE_URL}/api/auth/social-login/kakao`,
        {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
        }
    );

    const text = await backendRes.text();
    let data: any = null;

    if (text) {
        try {
            data = JSON.parse(text);
        } catch {
            data = text;
        }
    }

    const setCookie = backendRes.headers.get("set-cookie");

    if (!backendRes.ok) {
        const message =
            (data && (data.message || data.error)) ||
            `카카오 로그인 중 오류가 발생했습니다. (status: ${backendRes.status})`;

        const res = NextResponse.json({ message }, { status: backendRes.status });
        if (setCookie) {
            // 혹시 실패 응답에도 쿠키 내려오면 같이 전달
            res.headers.set("set-cookie", setCookie);
        }
        return res;
    }

    // ✅ 성공 응답: 백엔드에서 내려준 access_token 쿠키를
    //    localhost:3000(Next) 응답에 그대로 실어줌
    const res = NextResponse.json(data ?? {}, {
        status: backendRes.status,
    });
    if (setCookie) {
        res.headers.set("set-cookie", setCookie);
    }
    return res;
}