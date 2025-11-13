"use client";
import { useState, useEffect, useRef } from "react";

type Message = {
  role: "user" | "ai";
  text: string;
};

export default function ChatbotPanel() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg: Message = { role: "user", text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput("");

    setTimeout(() => {
      const aiMsg: Message = {
        role: "ai",
        text: "좋아요! 일정 초안을 만들어볼게요 ☀️",
      };
      setMessages(prev => [...prev, aiMsg]);
    }, 800);
  };

  return (
    <div className="flex flex-col h-[1080px] bg-white rounded-xl">
      <header className="px-4 py-3 border-b bg-white">
        <h2 className="font-semibold text-gray-800 text-center">AI 여행 플래너</h2>
      </header>

      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-white">
        {messages.length === 0 && (
          <p className="text-gray-400 text-sm text-center mt-8">
            AI 여행 플래너에게 일정 도움을 받아보세요
          </p>
        )}

        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`rounded-[10px] px-3 py-2 text-sm max-w-[75%] ${
                msg.role === "user"
                  ? "bg-[#008CFF] text-white"
                  : "bg-gray-100 text-gray-800"
              }`}
            >
              {msg.text}
            </div>
          </div>
        ))}
      </div>

        <form onSubmit={handleSend} className="sticky bottom-0 p-3 bg-white">
            <div className="relative w-full">
                {/* 입력창: 버튼 자리만큼 오른쪽 패딩 넉넉히 */}
                <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="메시지를 입력하세요..."
                className="w-full rounded-[10px] border px-4 py-3 pr-12 text-sm outline-none
                            focus:ring-2 focus:ring-[#008CFF] bg-white"
                />

                {/* 전송 버튼: 인풋 '안쪽' 우측에 고정 */}
                <button
                type="submit"
                disabled={!input.trim()}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 disabled:opacity-40"
                aria-label="전송"
                >
                {/* 아이콘은 아무거나: 예시로 종이비행기 SVG */}
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
                    xmlns="http://www.w3.org/2000/svg">
                    <path d="M3 11l18-8-8 18-2-7-8-3z"
                        stroke="currentColor" strokeWidth="1.6" />
                </svg>
                </button>
            </div>
        </form>
    </div>
  );
}


// "use client";
// import { useEffect, useRef, useState } from "react";

// type Message = {
//   role: "user" | "ai";
//   text: string;
// };

// export default function ChatbotPanel() {
//   const [messages, setMessages] = useState<Message[]>([]);
//   const [input, setInput] = useState("");
//   const [sending, setSending] = useState(false);
//   const scrollRef = useRef<HTMLDivElement>(null);

//   // 새 메시지 들어올 때 자동 스크롤
//   useEffect(() => {
//     const el = scrollRef.current;
//     if (!el) return;
//     el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
//   }, [messages]);

//   const handleSend = async (e: React.FormEvent) => {
//     e.preventDefault();
//     const value = input.trim();
//     if (!value) return;

//     const userMsg: Message = { role: "user", text: value };
//     setMessages((prev) => [...prev, userMsg]);
//     setInput("");
//     setSending(true);

//  try {
//     // 1) 대화 생성(초기 메시지 함께 전송)
//     const res1 = await fetch(`/api/trip/${tripId}/ai/conversations`, {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify({ message: value }),
//       // 필요하면 credentials: "include"
//     });
//     if (!res1.ok) throw new Error("대화 생성 실패");
//     const { conversationId } = await res1.json();

//     // 2) 스트리밍 수신 (ReadableStream 기준)
//     const res2 = await fetch(
//       `/api/trip/${tripId}/ai/conversations/${conversationId}/stream`
//     );
//     if (!res2.ok || !res2.body) throw new Error("스트리밍 실패");

//     const reader = res2.body.getReader();
//     const decoder = new TextDecoder();

//     // 첫 청크 전에 assistant 말풍선을 하나 만들어두면 깔끔함
//     setMessages((prev) => [...prev, { role: "ai", text: "" }]);

//     while (true) {
//       const { done, value: chunkValue } = await reader.read();
//       if (done) break;

//       const chunk = decoder.decode(chunkValue, { stream: true });

//       // 마지막 메시지가 ai라면 거기에 이어붙이기
//       setMessages((prev) => {
//         const last = prev[prev.length - 1];
//         if (last?.role === "ai") {
//           const next = [...prev];
//           next[next.length - 1] = { role: "ai", text: last.text + chunk };
//           return next;
//         }
//         // 혹시 순서 이슈로 ai가 없으면 새로 추가
//         return [...prev, { role: "ai", text: chunk }];
//       });
//     }

//     // 스트림 종료 시 별도 처리 필요 없으면 여기서 끝
//     // (accumulate해서 한 번에 세팅하고 싶다면 위 루프에서 누적해도 됨)
//   } catch (err) {
//     console.error(err);
//     // 에러 메시지를 사용자에게 표시(선택)
//     setMessages((prev) => [
//       ...prev,
//       { role: "ai", text: "죄송해요, 응답 중 문제가 발생했어요." },
//     ]);
//   } finally {
//     setSending(false);
//   }
// };

//   return (
//     <div className="flex flex-col h-full min-h-0 bg-white rounded-xl">
//       <header className="px-4 py-3 border-b bg-white">
//         <h2 className="font-semibold text-gray-800 text-center">AI 여행 플래너</h2>
//       </header>

//       {/* 스크롤 영역 */}
//       <div
//         ref={scrollRef}
//         className="flex-1 min-h-0 overflow-y-auto p-4 space-y-3 bg-white"
//       >
//         {messages.length === 0 && (
//           <p className="text-gray-400 text-sm text-center mt-8">
//             AI 여행 플래너에게 일정 도움을 받아보세요
//           </p>
//         )}

//         {messages.map((msg, i) => (
//           <div
//             key={i}
//             className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
//           >
//             <div
//               className={`rounded-[10px] px-3 py-2 text-sm max-w-[75%] break-words ${
//                 msg.role === "user"
//                   ? "bg-[#008CFF] text-white"
//                   : "bg-gray-100 text-gray-800"
//               }`}
//             >
//               {msg.text}
//             </div>
//           </div>
//         ))}
//       </div>

//       {/* 입력 영역 (sticky 불필요) */}
//       <form onSubmit={handleSend} className="p-3 bg-white border-t">
//         <div className="relative w-full">
//           {/* 버튼 자리만큼 padding-right 확보 */}
//           <input
//             type="text"
//             value={input}
//             onChange={(e) => setInput(e.currentTarget.value)}
//             placeholder="메시지를 입력하세요..."
//             className="w-full rounded-[10px] border px-4 py-3 pr-12 text-sm
//                        outline-none focus:ring-2 focus:ring-[#008CFF] bg-white"
//             aria-label="메시지 입력"
//           />

//           {/* 전송 버튼 (인풋 안쪽 우측) */}
//           <button
//             type="submit"
//             disabled={!input.trim() || sending}
//             className="absolute right-2 top-1/2 -translate-y-1/2 p-2 disabled:opacity-40"
//             aria-label="전송"
//             title="전송"
//           >
//             <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
//               xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
//               <path d="M3 11l18-8-8 18-2-7-8-3z"
//                 stroke="currentColor" strokeWidth="1.6" />
//             </svg>
//           </button>
//         </div>
//       </form>
//     </div>
//   );
// }
