// "use client";

// import { useState, useRef, useEffect } from "react";
// import type { Place } from "@/app/trips/_types/place";

// type Message = {
//   role: "user" | "ai";
//   text: string;
// };

// type ChatbotPanelProps = {
//   tripId: string;
//   candidates: Place[]; // 👉 여기 안에 wishlistItemId 가 들어있다고 가정
// };

// export default function ChatbotPanel({ tripId, candidates }: ChatbotPanelProps) {
//   const [messages, setMessages] = useState<Message[]>([]);
//   const [input, setInput] = useState("");
//   const [sending, setSending] = useState(false);

//   const [conversationId, setConversationId] = useState<number | null>(null);
//   const [startingConv, setStartingConv] = useState(false);

//   const scrollRef = useRef<HTMLDivElement>(null);
//   const eventSourceRef = useRef<EventSource | null>(null);

//   // 새 메시지가 생기면 아래로 스크롤
//   useEffect(() => {
//     if (!scrollRef.current) return;
//     scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
//   }, [messages]);

//   // 언마운트 시 SSE 정리
//   useEffect(() => {
//     return () => {
//       if (eventSourceRef.current) {
//         eventSourceRef.current.close();
//         eventSourceRef.current = null;
//       }
//     };
//   }, []);

//   // ✅ 위시리스트 후보(candidates)가 들어오면 대화 한 번 생성
//   useEffect(() => {
//     if (!candidates.length) return;
//     if (conversationId !== null) return;
//     if (startingConv) return;

//     startConversation();
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [candidates, conversationId]);

//   async function startConversation() {
//     setStartingConv(true);
//     try {
//       // 후보들에서 wishlistId만 추출
//       const selectedWishlistIds = candidates
//         .map((p: any) => p.wishlistItemId)
//         .filter(
//           (id: any): id is number | string =>
//             id !== undefined && id !== null
//         );

//       const body: any = { selectedWishlistIds };

//       const res = await fetch(`/api/trips/${tripId}/ai/conversations`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         credentials: "include",
//         body: JSON.stringify(body),
//       });

//       if (!res.ok) {
//         const errText = await res.text();
//         console.error("[AI CONV START ERROR]", res.status, errText);
//         setMessages((prev) => [
//           ...prev,
//           {
//             role: "ai",
//             text:
//               "AI 대화를 시작하는 중 오류가 발생했어요 😢\n" +
//               `(${res.status}) ${errText}`,
//           },
//         ]);
//         return;
//       }

//       const data: any = await res.json();

//       // 백엔드 응답 형태가 확실치 않으니, 최대한 유연하게 파싱
//       const convId: number | null =
//         data.conversationId ??
//         data.id ??
//         data.conversationId ??
//         data.conversation?.id ??
//         null;

//       if (convId == null) {
//         console.warn("[AI CONV START] conversationId 를 찾지 못했어요:", data);
//       } else {
//         setConversationId(convId);
//       }

//       // AI의 첫 환영 멘트 추출
//       const greeting: string =
//         data.message ??
//         data.firstMessage ??
//         (Array.isArray(data.messages) && data.messages.length > 0
//           ? data.messages[0].content ??
//             data.messages[0].text ??
//             ""
//           : "") ??
//         "";

//       if (greeting) {
//         setMessages((prev) => [
//           ...prev,
//           { role: "ai", text: greeting },
//         ]);
//       }
//     } catch (err) {
//       console.error("[AI CONV START ERROR]", err);
//       setMessages((prev) => [
//         ...prev,
//         {
//           role: "ai",
//           text:
//             "AI 대화를 시작하지 못했어요. 잠시 후 다시 시도해 주세요 😢",
//         },
//       ]);
//     } finally {
//       setStartingConv(false);
//     }
//   }

//   async function handleSend(e: React.FormEvent) {
//     e.preventDefault();
//     if (!input.trim() || sending) return;

//     const userMsg: Message = { role: "user", text: input };
//     setMessages((prev) => [...prev, userMsg]);
//     setInput("");
//     setSending(true);

//     try {
//       if (conversationId == null) {
//         // 혹시 아직 대화가 안 만들어졌다면 한 번 더 시도
//         await startConversation();
//       }
//       if (conversationId == null) {
//         // 그래도 없으면 그냥 포기
//         setMessages((prev) => [
//           ...prev,
//           {
//             role: "ai",
//             text:
//               "아직 AI 대화를 시작하지 못했어요. 잠시 후 다시 시도해 주세요 😢",
//           },
//         ]);
//         setSending(false);
//         return;
//       }

//       // 이전 스트림이 열려 있으면 정리
//       if (eventSourceRef.current) {
//         eventSourceRef.current.close();
//         eventSourceRef.current = null;
//       }

//       const url = `/api/trips/${tripId}/ai/conversations/${conversationId}/stream?message=${encodeURIComponent(
//         userMsg.text
//       )}`;

//       // ✅ fetch 대신 SSE 전용 EventSource 사용
//       const es = new EventSource(url);
//       eventSourceRef.current = es;

//       let aiIndex = -1;

//       // 우선 빈 AI 메시지 하나 추가해두고, 여기에 chunk를 append
//       setMessages((prev) => {
//         aiIndex = prev.length;
//         return [...prev, { role: "ai", text: "" }];
//       });

//       es.onmessage = (event) => {
//         const chunk = event.data ?? "";
//         // chunk를 마지막 AI 메시지에 붙이기
//         setMessages((prev) =>
//           prev.map((m, idx) =>
//             idx === aiIndex
//               ? { ...m, text: m.text + chunk }
//               : m
//           )
//         );
//       };

//       es.onerror = (err) => {
//         console.error("[AI STREAM ERROR]", err);
//         // 서버가 스트림을 정상 종료해도 onerror가 한 번 올 수 있음
//         es.close();
//         eventSourceRef.current = null;
//         setSending(false);
//       };
//     } catch (err) {
//       console.error("[AI CHAT ERROR]", err);
//       setMessages((prev) => [
//         ...prev,
//         {
//           role: "ai",
//           text:
//             "네트워크 오류로 AI 응답을 받지 못했어요. 잠시 후 다시 시도해 주세요 😢",
//         },
//       ]);
//       setSending(false);
//     }
//   }

//   return (
//     <div className="flex flex-col h-full bg-white rounded-xl">
//       <header className="px-4 py-3 border-b bg-white">
//         <h2 className="font-semibold text-gray-800 text-center">
//           AI 여행 플래너
//         </h2>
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
//         {messages.length === 0 && !startingConv && (
//           <p className="text-gray-400 text-sm text-center mt-8">
//             위시리스트에서 장소를 선택하고 <br />
//             여행 분위기나 조건을 적어주세요. <br />
//             (예: &quot;카페 위주로 느긋하게 돌아다니고 싶어요&quot;)
//           </p>
//         )}

//         {startingConv && messages.length === 0 && (
//           <p className="text-gray-400 text-sm text-center mt-8">
//             AI가 위시리스트를 읽는 중이에요… 😺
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
//             placeholder={
//               startingConv
//                 ? "AI가 준비 중이에요..."
//                 : "메시지를 입력하세요..."
//             }
//             disabled={startingConv}
//             className="w-full rounded-[10px] border px-4 py-3 pr-12 text-sm outline-none
//                        focus:ring-2 focus:ring-[#008CFF] bg-white disabled:bg-gray-50 disabled:cursor-not-allowed"
//           />

//           <button
//             type="submit"
//             disabled={!input.trim() || sending || startingConv}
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

import {
  useState,
  useRef,
  useEffect,
  useCallback,
} from "react";
import type { Place } from "@/app/trips/_types/place";

type Message = {
  role: "user" | "ai";
  text: string;
};

type ConversationInitResponse = {
  initialMessage?: {
    role: "AI" | "USER";
    content: string;
  };
  conversationId: number;
  status: string;
};

// 🔥 나중에 지도 마커 찍을 때 쓸 수 있는 일정 타입 (지금 당장은 안 써도 됨)
export type AIScheduleItem = {
  visitOrder: number;
  wishlistId?: number;
  placeName: string;
  lat: number;
  lng: number;
  arrivalTime?: string;
  durationMinutes?: number;
  aiComment?: string;
};

type ChatbotPanelProps = {
  tripId: string;
  candidates: Place[];

  /** 옵션: 스트림 안의 일정 JSON을 파싱해서 넘겨줌 (지도 마커 용) */
  onScheduleFromAI?: (items: AIScheduleItem[]) => void;
};

export default function ChatbotPanel({
  tripId,
  candidates,
  onScheduleFromAI,
}: ChatbotPanelProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [conversationId, setConversationId] = useState<number | null>(null);
  const [initializing, setInitializing] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);

  // 🔁 스트림 전체 텍스트(히스토리용) / 일정 한 번만 적용하기 위한 ref
  const scheduleAppliedRef = useRef(false);
  const eventSourceRef = useRef<EventSource | null>(null);
  const aiIndexRef = useRef<number | null>(null);

  // 새 메시지가 생기면 아래로 스크롤
  useEffect(() => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages]);

  // 💥 언마운트 시 SSE 정리
  useEffect(() => {
    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
        eventSourceRef.current = null;
      }
    };
  }, []);

  // ✂️ 스트림에서 누적된 텍스트에서 JSON 일정 배열 뽑기
  const extractScheduleItems = useCallback(
    (fullText: string): AIScheduleItem[] | null => {
      // ```json ... ``` 블록이 있으면 그 안에서 먼저 찾기
      const codeBlockMatch = fullText.match(/```json([\s\S]*?)```/);
      const target = codeBlockMatch ? codeBlockMatch[1] : fullText;

      const arrayMatch = target.match(/\[\s*\{[\s\S]*\}\s*\]/);
      if (!arrayMatch) return null;

      try {
        const arr = JSON.parse(arrayMatch[0]) as AIScheduleItem[];
        if (!Array.isArray(arr)) return null;
        return arr;
      } catch (e) {
        console.warn("[schedule JSON parse failed]", e);
        return null;
      }
    },
    []
  );

  // ✅ 후보(candidates)가 세팅되면: 대화 세션 생성 + 첫 인사 메시지 띄우기
  useEffect(() => {
    if (!tripId || candidates.length === 0) return;

    // 후보 바뀌면 새 대화로 간주
    setMessages([]);
    setConversationId(null);

    // 이전 스트림 있으면 종료
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }

    const wishlistIds = candidates
      .map((p: any) => p.wishlistItemId)
      .filter(
        (id: any): id is number | string =>
          id !== undefined && id !== null
      );

    if (wishlistIds.length === 0) return;

    const createConversation = async () => {
      setInitializing(true);
      try {
        const res = await fetch(`/api/trips/${tripId}/ai/conversations`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            selectedWishlistIds: wishlistIds,
          }),
        });

        if (!res.ok) {
          const text = await res.text();
          console.error("[AI CONVERSATION INIT ERROR]", res.status, text);
          setMessages([
            {
              role: "ai",
              text:
                "AI 대화 세션을 생성하는 데 실패했어요. 잠시 후 다시 시도해 주세요 😢",
            },
          ]);
          return;
        }

        const data: ConversationInitResponse = await res.json();

        if (data.conversationId === undefined || data.conversationId === null) {
          console.warn("[AI] conversationId가 응답에 없어요:", data);
        } else {
          setConversationId(data.conversationId);
        }

        const firstText = data.initialMessage?.content;
        if (firstText) {
          setMessages([
            {
              role: "ai",
              text: firstText,
            },
          ]);
        }
      } catch (err) {
        console.error("[AI CONVERSATION INIT ERROR]", err);
        setMessages([
          {
            role: "ai",
            text:
              "AI와의 대화를 시작하는 데 실패했어요. 네트워크 상태를 확인해 주세요 😢",
          },
        ]);
      } finally {
        setInitializing(false);
      }
    };

    createConversation();
  }, [tripId, candidates]);

  // ✅ 유저가 채팅 입력 후 전송할 때
  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || sending) return;

    if (conversationId == null) {
      alert("AI가 아직 준비 중이에요. 잠시만 기다려 주세요 🙏");
      return;
    }

    const userMsg: Message = { role: "user", text: input };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setSending(true);
    scheduleAppliedRef.current = false;

    // 혹시 이전 스트림 열려 있으면 닫기
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }

    try {
      const url = `/api/trips/${tripId}/ai/conversations/${conversationId}/stream?message=${encodeURIComponent(
        userMsg.text
      )}`;

      const es = new EventSource(url, { withCredentials: true });
      eventSourceRef.current = es;

      let fullText = "";
      let aiText = "";

      // 먼저 빈 AI 말풍선 하나 추가하고 index 기억
      setMessages((prev) => {
        const idx = prev.length;
        aiIndexRef.current = idx;
        return [...prev, { role: "ai", text: "" }];
      });

      // 🔥 백엔드가 보내는 event: CHAT 처리
      es.addEventListener("CHAT", (rawEvent) => {
        const event = rawEvent as MessageEvent;
        try {
          const parsed = JSON.parse(event.data) as {
            index: number;
            text: string;
          };

          const chunk = parsed.text ?? "";
          fullText += chunk;
          aiText += chunk;

          // 1) 채팅창에 실시간으로 글자 붙이기
          setMessages((prev) => {
            if (prev.length === 0) return prev;
            const copy = [...prev];
            const idx =
              aiIndexRef.current != null
                ? aiIndexRef.current
                : copy.length - 1;
            copy[idx] = { ...copy[idx], text: aiText };
            return copy;
          });

          // 2) 일정 JSON이 보이면 한 번만 콜백 호출
          if (!scheduleAppliedRef.current && onScheduleFromAI) {
            const items = extractScheduleItems(fullText);
            if (items && items.length > 0) {
              scheduleAppliedRef.current = true;
              onScheduleFromAI(items);
            }
          }
        } catch (e) {
          console.warn("[CHAT event parse error]", e);
        }
      });

      // 🔚 백엔드가 보내는 event: DONE 처리
      es.addEventListener("DONE", () => {
        es.close();
        eventSourceRef.current = null;
        setSending(false);
      });

      es.onerror = (err) => {
        console.error("[AI STREAM ERROR]", err);
        es.close();
        eventSourceRef.current = null;
        setSending(false);

        // 그래도 뭔가 쌓인 게 없으면 에러 메시지 추가
        if (!aiText) {
          setMessages((prev) => [
            ...prev,
            {
              role: "ai",
              text:
                "AI 응답 스트리밍 중 오류가 발생했어요. 잠시 후 다시 시도해 주세요 😢",
            },
          ]);
        }
      };
    } catch (err) {
      console.error("[AI CHAT ERROR]", err);
      setSending(false);
      setMessages((prev) => [
        ...prev,
        {
          role: "ai",
          text:
            "네트워크 오류로 AI 응답을 가져오지 못했어요. 잠시 후 다시 시도해 주세요 😢",
        },
      ]);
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
        {initializing && (
          <p className="mt-1 text-[11px] text-blue-500 text-center">
            위시리스트를 분석해서 대화를 준비 중이에요...
          </p>
        )}
      </header>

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
        {messages.length === 0 && !initializing && (
          <p className="text-gray-400 text-sm text-center mt-8">
            오른쪽 위시리스트에서 장소를 선택한 뒤
            <br />
            &quot;AI 플래너에게 도움받기&quot;를 눌러보세요.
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
              initializing
                ? "AI가 준비 중이에요..."
                : "메시지를 입력하세요..."
            }
            disabled={initializing || sending}
            className="w-full rounded-[10px] border px-4 py-3 pr-12 text-sm outline-none
                       focus:ring-2 focus:ring-[#008CFF] bg-white disabled:bg-gray-100"
          />

          <button
            type="submit"
            disabled={!input.trim() || sending || initializing}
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
