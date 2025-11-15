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
    <div className="flex flex-col h-[1080px]  mt-[80px] bg-white rounded-xl">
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


