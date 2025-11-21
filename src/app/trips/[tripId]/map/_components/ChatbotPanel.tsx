// "use client";

// import { useState, useRef, useEffect } from "react";
// import type { Place } from "@/app/trips/_types/place";

// type Message = {
//   role: "user" | "ai";
//   text: string;
// };

// type ChatbotPanelProps = {
//   tripId: string;
//   candidates: Place[];
// };

// export default function ChatbotPanel({ tripId, candidates }: ChatbotPanelProps) {
//   const [messages, setMessages] = useState<Message[]>([]);
//   const [input, setInput] = useState("");
//   const [sending, setSending] = useState(false);
//   const scrollRef = useRef<HTMLDivElement>(null);

//   // 새 메시지가 생기면 아래로 스크롤
//   useEffect(() => {
//     if (!scrollRef.current) return;
//     scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
//   }, [messages]);

//   async function handleSend(e: React.FormEvent) {
//     e.preventDefault();
//     if (!input.trim() || sending) return;

//     const userMsg: Message = { role: "user", text: input };
//     setMessages((prev) => [...prev, userMsg]);
//     setInput("");
//     setSending(true);

//     try {
//       // ✅ 선택된 장소들에서 wishlistId만 추출
//       const wishlistIds = candidates
//         .map((p: any) => p.wishlistItemId)
//         .filter((id: any): id is number | string => id !== undefined && id !== null);

//       const body = {
//         wishlistIds,
//         prompt: userMsg.text,
//       };

//       const res = await fetch(`/api/trips/${tripId}/ai/recommend-schedules`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         credentials: "include",
//         body: JSON.stringify(body),
//       });

//       if (!res.ok) {
//         const errText = await res.text();
//         setMessages((prev) => [
//           ...prev,
//           {
//             role: "ai",
//             text: `일정 생성 중 오류가 발생했어요 😢\n(${res.status}) ${errText}`,
//           },
//         ]);
//         return;
//       }

//       // 🔥 1) 우선 문자열로 받기
//       const raw = await res.text();

//       let aiText = "";

//       try {
//         // 🔥 2) JSON 파싱 시도
//         const parsed = JSON.parse(raw);

//         // 기대 형태:
//         // { rawText: string, rawJson: { scheduleItems: [...] }, ... }
//         const rawText: string | undefined =
//           typeof parsed === "object" && parsed !== null
//             ? (parsed.rawText as string | undefined)
//             : undefined;

//         const scheduleItems: any[] | undefined =
//           typeof parsed === "object" && parsed !== null
//             ? (parsed.rawJson?.scheduleItems as any[] | undefined)
//             : undefined;

//         // 2-1) rawText에서 맨 끝의 JSON 배열 부분( [ ... ] ) 잘라내기
//         let mainText = rawText ?? "";
//         if (mainText) {
//           const idx = mainText.indexOf("[\n");
//           if (idx !== -1) {
//             mainText = mainText.slice(0, idx).trim();
//           }
//         }

//         // 2-2) scheduleItems를 예쁘게 요약 텍스트로 변환
//         let scheduleSummary = "";
//         if (Array.isArray(scheduleItems) && scheduleItems.length > 0) {
//           const lines = scheduleItems.map((item) => {
//             const visitOrder = item.visitOrder ?? "?";
//             const time = item.arrivalTime ?? "";
//             const name = item.placeName ?? "";
//             const duration = item.durationMinutes
//               ? `${item.durationMinutes}분`
//               : "";
//             const comment = item.aiComment ?? "";

//             return `${visitOrder}. ${time} ${name}${
//               duration ? ` (${duration})` : ""
//             }${comment ? ` - ${comment}` : ""}`;
//           });

//           scheduleSummary = "\n\n📌 일정 요약\n" + lines.join("\n");
//         }

//         if (mainText || scheduleSummary) {
//           aiText = `${mainText}${scheduleSummary}`.trim();
//         } else {
//           // 혹시 위 구조가 아니면 그냥 전체 JSON을 fallback
//           aiText = raw || "일정을 생성했어요! 🗺️";
//         }
//       } catch {
//         // JSON 아니면 그대로 사용
//         aiText = raw || "일정을 생성했어요! 🗺️";
//       }

//       setMessages((prev) => [
//         ...prev,
//         {
//           role: "ai",
//           text: aiText,
//         },
//       ]);
//     } catch (err) {
//       console.error("[AI CHAT ERROR]", err);
//       setMessages((prev) => [
//         ...prev,
//         {
//           role: "ai",
//           text: "네트워크 오류로 일정을 가져오지 못했어요. 잠시 후 다시 시도해 주세요 😢",
//         },
//       ]);
//     } finally {
//       setSending(false);
//     }
//   }

//   return (
//     <div className="flex flex-col h-full bg-white rounded-xl">
//       <header className="px-4 py-3 border-b bg-white">
//         <h2 className="font-semibold text-gray-800 text-center">AI 여행 플래너</h2>
//         <p className="mt-1 text-[11px] text-gray-500 text-center">
//           Trip #{tripId} · 선택된 장소 {candidates.length}곳
//         </p>
//       </header>

//       {/* 후보 장소 간단 표시 */}
//       {candidates.length > 0 && (
//         <div className="px-4 py-2 border-b bg-gray-50">
//           <p className="text-[11px] text-gray-600">
//             아래 장소들을 중심으로 일정을 구성해드릴게요:
//           </p>
//           <p className="mt-1 text-[11px] text-gray-500 line-clamp-2">
//             {candidates.map((p) => p.name).join(" · ")}
//           </p>
//         </div>
//       )}

//       <div
//         ref={scrollRef}
//         className="flex-1 overflow-y-auto p-4 space-y-3 bg-white"
//       >
//         {messages.length === 0 && (
//           <p className="text-gray-400 text-sm text-center mt-8">
//             원하는 여행 분위기나 조건을 적어주세요. <br />
//             (예: &quot;카페 위주로 느긋하게 돌아다니고 싶어요&quot;)
//           </p>
//         )}

//         {messages.map((msg, i) => (
//           <div
//             key={i}
//             className={`flex ${
//               msg.role === "user" ? "justify-end" : "justify-start"
//             }`}
//           >
//             <div
//               className={`rounded-[10px] px-3 py-2 text-sm max-w-[75%] ${
//                 msg.role === "user"
//                   ? "bg-[#008CFF] text-white"
//                   : "bg-gray-100 text-gray-800 whitespace-pre-line"
//               }`}
//             >
//               {msg.text}
//             </div>
//           </div>
//         ))}
//       </div>

//       <form onSubmit={handleSend} className="sticky bottom-0 p-3 bg-white">
//         <div className="relative w-full">
//           <input
//             type="text"
//             value={input}
//             onChange={(e) => setInput(e.target.value)}
//             placeholder="메시지를 입력하세요..."
//             className="w-full rounded-[10px] border px-4 py-3 pr-12 text-sm outline-none
//                        focus:ring-2 focus:ring-[#008CFF] bg-white"
//           />

//           <button
//             type="submit"
//             disabled={!input.trim() || sending}
//             className="absolute right-2 top-1/2 -translate-y-1/2 p-2 disabled:opacity-40"
//             aria-label="전송"
//           >
//             <svg
//               width="20"
//               height="20"
//               viewBox="0 0 24 24"
//               fill="none"
//               xmlns="http://www.w3.org/2000/svg"
//             >
//               <path
//                 d="M3 11l18-8-8 18-2-7-8-3z"
//                 stroke="currentColor"
//                 strokeWidth="1.6"
//               />
//             </svg>
//           </button>
//         </div>
//       </form>
//     </div>
//   );
// }


"use client";

import { useState, useRef, useEffect } from "react";
import type { Place } from "@/app/trips/_types/place";

type Message = {
  role: "user" | "ai";
  text: string;
};

type ChatbotPanelProps = {
  tripId: string;
  candidates: Place[]; // 👉 여기 안에 wishlistItemId 가 들어있다고 가정
};

export default function ChatbotPanel({ tripId, candidates }: ChatbotPanelProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);

  const [conversationId, setConversationId] = useState<number | null>(null);
  const [startingConv, setStartingConv] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const eventSourceRef = useRef<EventSource | null>(null);

  // 새 메시지가 생기면 아래로 스크롤
  useEffect(() => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages]);

  // 언마운트 시 SSE 정리
  useEffect(() => {
    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
        eventSourceRef.current = null;
      }
    };
  }, []);

  // ✅ 위시리스트 후보(candidates)가 들어오면 대화 한 번 생성
  useEffect(() => {
    if (!candidates.length) return;
    if (conversationId !== null) return;
    if (startingConv) return;

    startConversation();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [candidates, conversationId]);

  async function startConversation() {
    setStartingConv(true);
    try {
      // 후보들에서 wishlistId만 추출
      const selectedWishlistIds = candidates
        .map((p: any) => p.wishlistItemId)
        .filter(
          (id: any): id is number | string =>
            id !== undefined && id !== null
        );

      const body: any = { selectedWishlistIds };

      const res = await fetch(`/api/trips/${tripId}/ai/conversations`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const errText = await res.text();
        console.error("[AI CONV START ERROR]", res.status, errText);
        setMessages((prev) => [
          ...prev,
          {
            role: "ai",
            text:
              "AI 대화를 시작하는 중 오류가 발생했어요 😢\n" +
              `(${res.status}) ${errText}`,
          },
        ]);
        return;
      }

      const data: any = await res.json();

      // 백엔드 응답 형태가 확실치 않으니, 최대한 유연하게 파싱
      const convId: number | null =
        data.conversationId ??
        data.id ??
        data.conversationId ??
        data.conversation?.id ??
        null;

      if (convId == null) {
        console.warn("[AI CONV START] conversationId 를 찾지 못했어요:", data);
      } else {
        setConversationId(convId);
      }

      // AI의 첫 환영 멘트 추출
      const greeting: string =
        data.message ??
        data.firstMessage ??
        (Array.isArray(data.messages) && data.messages.length > 0
          ? data.messages[0].content ??
            data.messages[0].text ??
            ""
          : "") ??
        "";

      if (greeting) {
        setMessages((prev) => [
          ...prev,
          { role: "ai", text: greeting },
        ]);
      }
    } catch (err) {
      console.error("[AI CONV START ERROR]", err);
      setMessages((prev) => [
        ...prev,
        {
          role: "ai",
          text:
            "AI 대화를 시작하지 못했어요. 잠시 후 다시 시도해 주세요 😢",
        },
      ]);
    } finally {
      setStartingConv(false);
    }
  }

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || sending) return;

    const userMsg: Message = { role: "user", text: input };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setSending(true);

    try {
      if (conversationId == null) {
        // 혹시 아직 대화가 안 만들어졌다면 한 번 더 시도
        await startConversation();
      }
      if (conversationId == null) {
        // 그래도 없으면 그냥 포기
        setMessages((prev) => [
          ...prev,
          {
            role: "ai",
            text:
              "아직 AI 대화를 시작하지 못했어요. 잠시 후 다시 시도해 주세요 😢",
          },
        ]);
        setSending(false);
        return;
      }

      // 이전 스트림이 열려 있으면 정리
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
        eventSourceRef.current = null;
      }

      const url = `/api/trips/${tripId}/ai/conversations/${conversationId}/stream?message=${encodeURIComponent(
        userMsg.text
      )}`;

      // ✅ fetch 대신 SSE 전용 EventSource 사용
      const es = new EventSource(url);
      eventSourceRef.current = es;

      let aiIndex = -1;

      // 우선 빈 AI 메시지 하나 추가해두고, 여기에 chunk를 append
      setMessages((prev) => {
        aiIndex = prev.length;
        return [...prev, { role: "ai", text: "" }];
      });

      es.onmessage = (event) => {
        const chunk = event.data ?? "";
        // chunk를 마지막 AI 메시지에 붙이기
        setMessages((prev) =>
          prev.map((m, idx) =>
            idx === aiIndex
              ? { ...m, text: m.text + chunk }
              : m
          )
        );
      };

      es.onerror = (err) => {
        console.error("[AI STREAM ERROR]", err);
        // 서버가 스트림을 정상 종료해도 onerror가 한 번 올 수 있음
        es.close();
        eventSourceRef.current = null;
        setSending(false);
      };
    } catch (err) {
      console.error("[AI CHAT ERROR]", err);
      setMessages((prev) => [
        ...prev,
        {
          role: "ai",
          text:
            "네트워크 오류로 AI 응답을 받지 못했어요. 잠시 후 다시 시도해 주세요 😢",
        },
      ]);
      setSending(false);
    }
  }

  return (
    <div className="flex flex-col h-full bg-white rounded-xl">
      <header className="px-4 py-3 border-b bg-white">
        <h2 className="font-semibold text-gray-800 text-center">
          AI 여행 플래너
        </h2>
        <p className="mt-1 text-[11px] text-gray-500 text-center">
          Trip #{tripId} · 선택된 장소 {candidates.length}곳
        </p>
      </header>

      {/* 후보 장소 간단 표시 */}
      {candidates.length > 0 && (
        <div className="px-4 py-2 border-b bg-gray-50">
          <p className="text-[11px] text-gray-600">
            아래 장소들을 중심으로 일정을 구성해드릴게요:
          </p>
          <p className="mt-1 text-[11px] text-gray-500 line-clamp-2">
            {candidates.map((p) => p.name).join(" · ")}
          </p>
        </div>
      )}

      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-3 bg-white"
      >
        {messages.length === 0 && !startingConv && (
          <p className="text-gray-400 text-sm text-center mt-8">
            위시리스트에서 장소를 선택하고 <br />
            여행 분위기나 조건을 적어주세요. <br />
            (예: &quot;카페 위주로 느긋하게 돌아다니고 싶어요&quot;)
          </p>
        )}

        {startingConv && messages.length === 0 && (
          <p className="text-gray-400 text-sm text-center mt-8">
            AI가 위시리스트를 읽는 중이에요… 😺
          </p>
        )}

        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex ${
              msg.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`rounded-[10px] px-3 py-2 text-sm max-w-[75%] ${
                msg.role === "user"
                  ? "bg-[#008CFF] text-white"
                  : "bg-gray-100 text-gray-800 whitespace-pre-line"
              }`}
            >
              {msg.text}
            </div>
          </div>
        ))}
      </div>

      <form onSubmit={handleSend} className="sticky bottom-0 p-3 bg-white">
        <div className="relative w-full">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              startingConv
                ? "AI가 준비 중이에요..."
                : "메시지를 입력하세요..."
            }
            disabled={startingConv}
            className="w-full rounded-[10px] border px-4 py-3 pr-12 text-sm outline-none
                       focus:ring-2 focus:ring-[#008CFF] bg-white disabled:bg-gray-50 disabled:cursor-not-allowed"
          />

          <button
            type="submit"
            disabled={!input.trim() || sending || startingConv}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 disabled:opacity-40"
            aria-label="전송"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M3 11l18-8-8 18-2-7-8-3z"
                stroke="currentColor"
                strokeWidth="1.6"
              />
            </svg>
          </button>
        </div>
      </form>
    </div>
  );
}
