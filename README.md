# TripLog 🌏✈️  
카카오 API를 활용하여 여행 기록과 AI를 결합한 트립 다이어리 & 일정 관리 서비스

> “여행의 순간을 잊기 전에, 사진과 여행 장소만 있어도 AI가 정리해 주는 서비스”

---

## 📝 프로젝트 소개

**TripLog**는 여행 전/중/후에 남기는 기록을  
**여행(Trip) / 일정 / 트립노트(TripNote) / 사진** 단위로 관리하고,  
AI가 여행 일정과 일기 생성을 도와주는 웹 서비스입니다.

프론트엔드는 **Next.js(App Router) 기반 SSR**과  
**카카오 공유 + 검색 노출(SEO)** 을 고려한 구조로 설계했습니다.

---

## ✨ 주요 기능

- **인증 & 계정 플로우**
  - 이메일 로그인, 카카오 소셜 로그인
  - 이메일 인증 / 비밀번호 재설정 링크 처리

- **여행 관리**
  - 여행 생성 / 수정 / 삭제, 여행 목록 조회
  - 제목, 기간 등 기본 정보 관리

- **지도 & 위시리스트 (카카오 지도)**
  - 카카오 지도 기반 여행 장소/위시리스트 관리
  
- **AI 일정 생성**
  - 위시리스트 + 자연어 요청(예: “부산 일정 짜줘”) 취향 기반 일정 추천
  - OpenAI Structured Output(JSON) + SSE 스트리밍 UI 활용
  - 지도 기반 순서 시각화 (마커 매핑)

- **AI 트립노트**
  - 여행 제목 / 날짜 / 장소에 사진을 추가하여 AI가 오늘의 트립노트 생성
  - 백엔드 이미지 리사이징을 통해 프론트엔드 기기별 이미지 활용
  
- **트립노트 관리**
  - 전체 / 공유됨 여행 기록(TripNote) 보관
  - 제목 / 내용 / 대표 이미지 관리
  - 전체 트립노트 목록 카드 뷰 + “공유됨” 뱃지 표시

- **공유 & SEO (SSR + 카카오톡 카드)**
  - `/public/share/{shareToken}` SSR 페이지로 공유 전용 뷰 제공
  - title/description/OG 이미지 메타 태그 자동 구성
  - 공유 URL을 `SITE_URL + /public/share/{shareToken}` 형태로 강제해 카카오 스크랩/검색 노출 안정화

---

## 🛠 기술 스택

**Frontend**

- Next.js 15 (App Router, Server Components, SSR)
- TypeScript
- Tailwind CSS, shadcn/ui
- Vercel 배포
- ESLint + Prettier

---

## ⚙️ 실행 방법

```bash
# 의존성 설치
npm install

# 로컬 개발 서버 실행
npm run dev
# http://localhost:3000
```
---

## 📁 폴더 구조 (프론트)

```bash
src/
  app/
    page.tsx                      # 홈
    trips/
      [tripId]/map/page.tsx       # 지도/위시리스트
      [tripId]/tripnotes/
        new/page.tsx              # 트립노트 생성
        [noteId]/page.tsx         # 트립노트 상세
    tripnotes/page.tsx            # 트립노트 모아보기
    api/...                       # Next.js Route Handlers (백엔드 프록시, 인증/공유 API 등)
    auth/...                      # 로그인/회원가입/비번 재설정/이메일 인증 등
    public/share/[shareToken]/    # 공유 트립노트 SSR 페이지
  components/
    common/                       # Header, 모달 등
    home/                         # 홈 전용 카드/섹션 컴포넌트
    tripnote/                     # TripnoteCard, KakaoShareButton 등
    ui/calendar.tsx               # Shadcn/ui 캘린더
  lib/
    apiClient.ts                  # 공통 API 클라이언트
