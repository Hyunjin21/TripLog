// // // "use client";

// // // import {
// // //   useState,
// // //   useRef,
// // //   useEffect,
// // //   useCallback,
// // // } from "react";
// // // import type { Place } from "@/app/trips/_types/place";

// // // type Message = {
// // //   role: "user" | "ai";
// // //   text: string;
// // // };

// // // type ConversationInitResponse = {
// // //   initialMessage?: {
// // //     role: "AI" | "USER";
// // //     content: string;
// // //   };
// // //   conversationId: number;
// // //   status: string;
// // // };

// // // // 🔥 지도 마커 찍을 때 쓰는 일정 타입
// // // export type AIScheduleItem = {
// // //   visitOrder: number;
// // //   wishlistId?: number;
// // //   placeName: string;
// // //   lat: number;
// // //   lng: number;
// // //   arrivalTime?: string;
// // //   durationMinutes?: number;
// // //   aiComment?: string;
// // // };

// // // type ChatbotPanelProps = {
// // //   tripId: string;
// // //   tripTitle: string; 
// // //   travelDate: string; // ✅ apply-schedules 에 보낼 날짜
// // //   candidates: Place[];

// // //   /** 스트림 안의 일정 JSON을 파싱해서 넘겨줌 (지도 마커 용) */
// // //   onScheduleFromAI?: (items: AIScheduleItem[]) => void;

// // //   /** 일정 확정 후 상위에서 오늘 일정 다시 불러오고 싶을 때 (옵션) */
// // //   onSchedulesApplied?: () => void;
// // // };

// // // export default function ChatbotPanel({
// // //   tripId,
// // //   tripTitle,
// // //   travelDate,
// // //   candidates,
// // //   onScheduleFromAI,
// // //   onSchedulesApplied,
// // // }: ChatbotPanelProps) {
// // //   const [messages, setMessages] = useState<Message[]>([]);
// // //   const [input, setInput] = useState("");
// // //   const [sending, setSending] = useState(false);
// // //   const [conversationId, setConversationId] = useState<number | null>(null);
// // //   const [initializing, setInitializing] = useState(false);

// // //   // ✅ 마지막으로 파싱에 성공한 일정 + 그걸 확정 중인지
// // //   const [lastScheduleItems, setLastScheduleItems] = useState<AIScheduleItem[] | null>(null);
// // //   const [applying, setApplying] = useState(false);

// // //   const scrollRef = useRef<HTMLDivElement>(null);

// // //   // 🔁 일정 한 번만 적용하기 위한 ref
// // //   const scheduleAppliedRef = useRef(false);
// // //   const eventSourceRef = useRef<EventSource | null>(null);
// // //   const aiIndexRef = useRef<number | null>(null);

// // //   // 새 메시지가 생기면 아래로 스크롤
// // //   useEffect(() => {
// // //     if (!scrollRef.current) return;
// // //     scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
// // //   }, [messages]);

// // //   // 💥 언마운트 시 SSE 정리
// // //   useEffect(() => {
// // //     return () => {
// // //       if (eventSourceRef.current) {
// // //         eventSourceRef.current.close();
// // //         eventSourceRef.current = null;
// // //       }
// // //     };
// // //   }, []);

// // //   // ✂️ 스트림에서 누적된 텍스트에서 JSON 일정 배열 뽑기
// // //   const extractScheduleItems = useCallback(
// // //     (fullText: string): AIScheduleItem[] | null => {
// // //       // 1️⃣ ```json ... ``` 블록이 있으면 그 안에서 우선 찾기
// // //       const codeBlockMatch = fullText.match(/```json([\s\S]*?)```/);
// // //       const target = codeBlockMatch ? codeBlockMatch[1] : fullText;

// // //       // 2️⃣ 먼저 진짜 JSON 배열 형태 [ {...}, {...} ] 시도
// // //       const arrayMatch = target.match(/\[\s*\{[\s\S]*\}\s*\]/);
// // //       if (arrayMatch) {
// // //         try {
// // //           const arr = JSON.parse(arrayMatch[0]) as AIScheduleItem[];
// // //           if (Array.isArray(arr) && arr.length > 0) {
// // //             return arr;
// // //           }
// // //         } catch (e) {
// // //           console.warn("[schedule JSON array parse failed]", e);
// // //         }
// // //       }

// // //       // 3️⃣ fallback: `{...}, {...}, {...}` 나열된 형태
// // //       const objectMatches = target.match(/\{[\s\S]*?\}/g);
// // //       if (!objectMatches || objectMatches.length === 0) return null;

// // //       const items: AIScheduleItem[] = [];
// // //       for (const m of objectMatches) {
// // //         try {
// // //           const obj = JSON.parse(m) as AIScheduleItem;
// // //           // 최소한 visitOrder, lat, lng 있는 것만 일정으로 인정
// // //           if (
// // //             typeof obj.visitOrder === "number" &&
// // //             typeof obj.lat === "number" &&
// // //             typeof obj.lng === "number"
// // //           ) {
// // //             items.push(obj);
// // //           }
// // //         } catch {
// // //           // 하나 실패해도 나머지는 계속 시도
// // //         }
// // //       }

// // //       if (items.length === 0) return null;
// // //       return items;
// // //     },
// // //     []
// // //   );

// // //   // ✅ 후보(candidates)가 세팅되면: 대화 세션 생성 + 첫 인사 메시지 띄우기
// // //   useEffect(() => {
// // //     if (!tripId || candidates.length === 0) return;

// // //     // 후보 바뀌면 새 대화로 간주
// // //     setMessages([]);
// // //     setConversationId(null);
// // //     setLastScheduleItems(null);

// // //     // 이전 스트림 있으면 종료
// // //     if (eventSourceRef.current) {
// // //       eventSourceRef.current.close();
// // //       eventSourceRef.current = null;
// // //     }

// // //     const wishlistIds = candidates
// // //       .map((p: any) => p.wishlistItemId)
// // //       .filter(
// // //         (id: any): id is number | string =>
// // //           id !== undefined && id !== null
// // //       );

// // //     if (wishlistIds.length === 0) return;

// // //     const createConversation = async () => {
// // //       setInitializing(true);
// // //       try {
// // //         const res = await fetch(`/api/trips/${tripId}/ai/conversations`, {
// // //           method: "POST",
// // //           headers: { "Content-Type": "application/json" },
// // //           credentials: "include",
// // //           body: JSON.stringify({
// // //             selectedWishlistIds: wishlistIds,
// // //           }),
// // //         });

// // //         if (!res.ok) {
// // //           const text = await res.text();
// // //           console.error("[AI CONVERSATION INIT ERROR]", res.status, text);
// // //           setMessages([
// // //             {
// // //               role: "ai",
// // //               text:
// // //                 "AI 대화 세션을 생성하는 데 실패했어요. 잠시 후 다시 시도해 주세요 😢",
// // //             },
// // //           ]);
// // //           return;
// // //         }

// // //         const data: ConversationInitResponse = await res.json();

// // //         if (data.conversationId === undefined || data.conversationId === null) {
// // //           console.warn("[AI] conversationId가 응답에 없어요:", data);
// // //         } else {
// // //           setConversationId(data.conversationId);
// // //         }

// // //         const firstText = data.initialMessage?.content;
// // //         if (firstText) {
// // //           setMessages([
// // //             {
// // //               role: "ai",
// // //               text: firstText,
// // //             },
// // //           ]);
// // //         }
// // //       } catch (err) {
// // //         console.error("[AI CONVERSATION INIT ERROR]", err);
// // //         setMessages([
// // //           {
// // //             role: "ai",
// // //             text:
// // //               "AI와의 대화를 시작하는 데 실패했어요. 네트워크 상태를 확인해 주세요 😢",
// // //           },
// // //         ]);
// // //       } finally {
// // //         setInitializing(false);
// // //       }
// // //     };

// // //     createConversation();
// // //   }, [tripId, candidates]);

// // //   // 🧠 특정 대화(conversation)의 "마지막 AI 메시지 id" 가져오기
// // //   async function fetchLastAiMessageId(): Promise<number | null> {
// // //     if (!conversationId) return null;

// // //     try {
// // //       const res = await fetch(
// // //         `/api/trips/${tripId}/ai/conversations/${conversationId}`,
// // //         {
// // //           method: "GET",
// // //           credentials: "include",
// // //         }
// // //       );

// // //       if (!res.ok) {
// // //         console.error(
// // //           "[GET CONVERSATION DETAIL ERROR]",
// // //           res.status,
// // //           await res.text()
// // //         );
// // //         return null;
// // //       }

// // //       const data = await res.json() as {
// // //         messages?: { id: number; role: string; content: string }[];
// // //       };

// // //       const aiMessages = (data.messages ?? []).filter(
// // //         (m) => m.role === "AI"
// // //       );
// // //       if (aiMessages.length === 0) return null;

// // //       const last = aiMessages[aiMessages.length - 1];
// // //       return last.id;
// // //     } catch (err) {
// // //       console.error("[GET CONVERSATION DETAIL ERROR]", err);
// // //       return null;
// // //     }
// // //   }

// // //   // ✅ "이 일정으로 확정하기" 버튼 클릭
// // //   async function handleApplySchedule() {
// // //     if (!conversationId || !lastScheduleItems || !travelDate) return;

// // //     setApplying(true);
// // //     try {
// // //       const aiMessageId = await fetchLastAiMessageId();
// // //       if (!aiMessageId) {
// // //         alert("일정을 포함한 AI 메시지를 찾지 못했어요 😢");
// // //         return;
// // //       }

// // //       const wishlistIds = lastScheduleItems
// // //         .map((i) => i.wishlistId)
// // //         .filter((id): id is number => typeof id === "number");

// // //       const body: any = {
// // //         travelDate,
// // //         aiMessageId,
// // //       };
// // //       if (wishlistIds.length > 0) {
// // //         body.wishListIds = wishlistIds; // 🔥 백엔드 스펙에 맞게 key 이름 확인 (wishListIds / wishlistIds)
// // //       }

// // //       const res = await fetch(
// // //         `/api/trips/${tripId}/ai/conversations/${conversationId}/apply-schedules`,
// // //         {
// // //           method: "POST",
// // //           headers: { "Content-Type": "application/json" },
// // //           credentials: "include",
// // //           body: JSON.stringify(body),
// // //         }
// // //       );

// // //       if (!res.ok) {
// // //         console.error(
// // //           "[APPLY SCHEDULES ERROR]",
// // //           res.status,
// // //           await res.text()
// // //         );
// // //         alert("일정 확정에 실패했어요. 잠시 후 다시 시도해 주세요 😢");
// // //         return;
// // //       }

// // //       alert("오늘 일정이 확정되었어요! 🎉");
// // //       onSchedulesApplied?.();
// // //     } catch (err) {
// // //       console.error("[APPLY SCHEDULES ERROR]", err);
// // //       alert("네트워크 오류로 일정 확정에 실패했어요 😢");
// // //     } finally {
// // //       setApplying(false);
// // //     }
// // //   }

// // //   // ✅ 유저가 채팅 입력 후 전송할 때
// // //   async function handleSend(e: React.FormEvent) {
// // //     e.preventDefault();
// // //     if (!input.trim() || sending) return;

// // //     if (conversationId == null) {
// // //       alert("AI가 아직 준비 중이에요. 잠시만 기다려 주세요 🙏");
// // //       return;
// // //     }

// // //     const userMsg: Message = { role: "user", text: input };
// // //     setMessages((prev) => [...prev, userMsg]);
// // //     setInput("");
// // //     setSending(true);
// // //     scheduleAppliedRef.current = false;
// // //     setLastScheduleItems(null); // 새 요청 시작했으니 이전 일정은 초기화

// // //     // 혹시 이전 스트림 열려 있으면 닫기
// // //     if (eventSourceRef.current) {
// // //       eventSourceRef.current.close();
// // //       eventSourceRef.current = null;
// // //     }

// // //     try {
// // //       const url = `/api/trips/${tripId}/ai/conversations/${conversationId}/stream?message=${encodeURIComponent(
// // //         userMsg.text
// // //       )}`;

// // //       const es = new EventSource(url, { withCredentials: true });
// // //       eventSourceRef.current = es;

// // //       let fullText = "";
// // //       let aiText = "";

// // //       // 먼저 빈 AI 말풍선 하나 추가하고 index 기억
// // //       setMessages((prev) => {
// // //         const idx = prev.length;
// // //         aiIndexRef.current = idx;
// // //         return [...prev, { role: "ai", text: "" }];
// // //       });

// // //       // 🔥 백엔드가 보내는 event: CHAT 처리
// // //       es.addEventListener("CHAT", (rawEvent) => {
// // //         const event = rawEvent as MessageEvent;
// // //         try {
// // //           const parsed = JSON.parse(event.data) as {
// // //             index: number;
// // //             text: string;
// // //           };

// // //           const chunk = parsed.text ?? "";
// // //           fullText += chunk;
// // //           aiText += chunk;

// // //           // 1) 채팅창에 실시간으로 글자 붙이기
// // //           setMessages((prev) => {
// // //             if (prev.length === 0) return prev;
// // //             const copy = [...prev];
// // //             const idx =
// // //               aiIndexRef.current != null
// // //                 ? aiIndexRef.current
// // //                 : copy.length - 1;
// // //             copy[idx] = { ...copy[idx], text: aiText };
// // //             return copy;
// // //           });

// // //           // 2) 일정 JSON이 보이면 한 번만 콜백 호출 + lastScheduleItems 저장
// // //           if (!scheduleAppliedRef.current && onScheduleFromAI) {
// // //             const items = extractScheduleItems(fullText);
// // //             if (items && items.length > 0) {
// // //               scheduleAppliedRef.current = true;
// // //               console.log("[DEBUG] onScheduleFromAI items =", items);
// // //               onScheduleFromAI(items);
// // //               setLastScheduleItems(items);
// // //             }
// // //           }
// // //         } catch (e) {
// // //           console.warn("[CHAT event parse error]", e);
// // //         }
// // //       });

// // //       // 🔚 백엔드가 보내는 event: DONE 처리
// // //       es.addEventListener("DONE", () => {
// // //         es.close();
// // //         eventSourceRef.current = null;
// // //         setSending(false);
// // //       });

// // //       es.onerror = (err) => {
// // //         console.error("[AI STREAM ERROR]", err);
// // //         es.close();
// // //         eventSourceRef.current = null;
// // //         setSending(false);

// // //         // 그래도 뭔가 쌓인 게 없으면 에러 메시지 추가
// // //         if (!aiText) {
// // //           setMessages((prev) => [
// // //             ...prev,
// // //             {
// // //               role: "ai",
// // //               text:
// // //                 "AI 응답 스트리밍 중 오류가 발생했어요. 잠시 후 다시 시도해 주세요 😢",
// // //             },
// // //           ]);
// // //         }
// // //       };
// // //     } catch (err) {
// // //       console.error("[AI CHAT ERROR]", err);
// // //       setSending(false);
// // //       setMessages((prev) => [
// // //         ...prev,
// // //         {
// // //           role: "ai",
// // //           text:
// // //             "네트워크 오류로 AI 응답을 가져오지 못했어요. 잠시 후 다시 시도해 주세요 😢",
// // //         },
// // //       ]);
// // //     }
// // //   }

// // //   return (
// // //     <div className="flex flex-col h-full bg-white rounded-xl">
// // //       <header className="px-4 py-3 border-b bg-white">
// // //         <h2 className="font-semibold text-gray-800 text-center">
// // //           AI 여행 플래너
// // //         </h2>
// // //         <p className="mt-1 text-[11px] text-gray-500 text-center">
// // //           {tripTitle} · 선택된 장소 {candidates.length}곳
// // //         </p>
// // //         {initializing && (
// // //           <p className="mt-1 text-[11px] text-blue-500 text-center">
// // //             위시리스트를 분석해서 대화를 준비 중이에요...
// // //           </p>
// // //         )}

// // //         {/* ✅ 일정이 파싱되어 있을 때만 확정 버튼 노출 */}
// // //         {lastScheduleItems && (
// // //           <button
// // //             type="button"
// // //             onClick={handleApplySchedule}
// // //             disabled={applying}
// // //             className="mt-2 w-full rounded-[8px] bg-[#008CFF] text-white text-[11px] py-2 disabled:bg-gray-300"
// // //           >
// // //             {applying ? "일정 확정 중..." : "이 일정으로 확정하기"}
// // //           </button>
// // //         )}
// // //       </header>

// // //       {candidates.length > 0 && (
// // //         <div className="px-4 py-2 border-b bg-gray-50">
// // //           <p className="text-[11px] text-gray-600">
// // //             아래 장소들을 중심으로 일정을 구성해드릴게요:
// // //           </p>
// // //           <p className="mt-1 text-[11px] text-gray-500 line-clamp-2">
// // //             {candidates.map((p) => p.name).join(" · ")}
// // //           </p>
// // //         </div>
// // //       )}

// // //       <div
// // //         ref={scrollRef}
// // //         className="flex-1 overflow-y-auto p-4 space-y-3 bg-white"
// // //       >
// // //         {messages.length === 0 && !initializing && (
// // //           <p className="text-gray-400 text-sm text-center mt-8">
// // //             오른쪽 위시리스트에서 장소를 선택한 뒤
// // //             <br />
// // //             &quot;AI 플래너에게 도움받기&quot;를 눌러보세요.
// // //           </p>
// // //         )}

// // //         {messages.map((msg, i) => (
// // //           <div
// // //             key={i}
// // //             className={`flex ${
// // //               msg.role === "user" ? "justify-end" : "justify-start"
// // //             }`}
// // //           >
// // //             <div
// // //               className={`rounded-[10px] px-3 py-2 text-sm max-w-[75%] ${
// // //                 msg.role === "user"
// // //                   ? "bg-[#008CFF] text-white"
// // //                   : "bg-gray-100 text-gray-800 whitespace-pre-line"
// // //               }`}
// // //             >
// // //               {msg.text}
// // //             </div>
// // //           </div>
// // //         ))}
// // //       </div>

// // //       <form onSubmit={handleSend} className="sticky bottom-0 p-3 bg-white">
// // //         <div className="relative w-full">
// // //           <input
// // //             type="text"
// // //             value={input}
// // //             onChange={(e) => setInput(e.target.value)}
// // //             placeholder={
// // //               initializing
// // //                 ? "AI가 준비 중이에요..."
// // //                 : "메시지를 입력하세요..."
// // //             }
// // //             disabled={initializing || sending}
// // //             className="w-full rounded-[10px] border px-4 py-3 pr-12 text-sm outline-none
// // //                        focus:ring-2 focus:ring-[#008CFF] bg-white disabled:bg-gray-100"
// // //           />

// // //           <button
// // //             type="submit"
// // //             disabled={!input.trim() || sending || initializing}
// // //             className="absolute right-2 top-1/2 -translate-y-1/2 p-2 disabled:opacity-40"
// // //             aria-label="전송"
// // //           >
// // //             <svg
// // //               width="20"
// // //               height="20"
// // //               viewBox="0 0 24 24"
// // //               fill="none"
// // //               xmlns="http://www.w3.org/2000/svg"
// // //             >
// // //               <path
// // //                 d="M3 11l18-8-8 18-2-7-8-3z"
// // //                 stroke="currentColor"
// // //                 strokeWidth="1.6"
// // //               />
// // //             </svg>
// // //           </button>
// // //         </div>
// // //       </form>
// // //     </div>
// // //   );
// // // }


// // "use client";

// // import {
// //   useState,
// //   useRef,
// //   useEffect,
// //   useCallback,
// // } from "react";
// // import type { Place } from "@/app/trips/_types/place";

// // type Message = {
// //   role: "user" | "ai";
// //   text: string;
// // };

// // type ConversationInitResponse = {
// //   initialMessage?: {
// //     role: "AI" | "USER";
// //     content: string;
// //   };
// //   conversationId: number;
// //   status: string;
// // };

// // // 🔥 지도 마커 찍을 때 쓰는 일정 타입
// // export type AIScheduleItem = {
// //   visitOrder: number;
// //   wishlistId?: number;
// //   placeName: string;
// //   lat: number;
// //   lng: number;
// //   arrivalTime?: string;
// //   durationMinutes?: number;
// //   aiComment?: string;
// // };

// // type ChatbotPanelProps = {
// //   tripId: string;
// //   tripTitle: string;
// //   travelDate: string; // ✅ apply-schedules 에 보낼 날짜
// //   candidates: Place[];

// //   /** 스트림 안의 일정 JSON을 파싱해서 넘겨줌 (지도 마커 용) */
// //   onScheduleFromAI?: (items: AIScheduleItem[]) => void;

// //   /** 일정 확정 후 상위에서 오늘 일정 다시 불러오고 싶을 때 (옵션) */
// //   onSchedulesApplied?: () => void;

// //   /** 💫 일정 JSON 생성/파싱 & 지도 그리기 준비 중 상태를 상위에 알려줌 (옵션) */
// //   onScheduleLoadingChange?: (loading: boolean) => void;
// // };

// // export default function ChatbotPanel({
// //   tripId,
// //   tripTitle,
// //   travelDate,
// //   candidates,
// //   onScheduleFromAI,
// //   onSchedulesApplied,
// //   onScheduleLoadingChange,
// // }: ChatbotPanelProps) {
// //   const [messages, setMessages] = useState<Message[]>([]);
// //   const [input, setInput] = useState("");
// //   const [sending, setSending] = useState(false);
// //   const [conversationId, setConversationId] = useState<number | null>(null);
// //   const [initializing, setInitializing] = useState(false);

// //   // ✅ 마지막으로 파싱에 성공한 일정 + 그걸 확정 중인지
// //   const [lastScheduleItems, setLastScheduleItems] = useState<AIScheduleItem[] | null>(null);
// //   const [applying, setApplying] = useState(false);

// //   const scrollRef = useRef<HTMLDivElement>(null);

// //   // 🔁 일정 한 번만 적용하기 위한 ref
// //   const scheduleAppliedRef = useRef(false);
// //   const eventSourceRef = useRef<EventSource | null>(null);
// //   const aiIndexRef = useRef<number | null>(null);

// //   // 💫 JSON / 스케줄 로딩 상태 감지용 ref
// //   const scheduleLoadingRef = useRef(false);

// //   // 새 메시지가 생기면 아래로 스크롤
// //   useEffect(() => {
// //     if (!scrollRef.current) return;
// //     scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
// //   }, [messages]);

// //   // 💥 언마운트 시 SSE 정리
// //   useEffect(() => {
// //     return () => {
// //       if (eventSourceRef.current) {
// //         eventSourceRef.current.close();
// //         eventSourceRef.current = null;
// //       }
// //     };
// //   }, []);

// //   // ✂️ 스트림에서 누적된 텍스트에서 JSON 일정 배열 뽑기
// //   const extractScheduleItems = useCallback(
// //     (fullText: string): AIScheduleItem[] | null => {
// //       // 1️⃣ ```json ... ``` 블록이 있으면 그 안에서 우선 찾기
// //       const codeBlockMatch = fullText.match(/```json([\s\S]*?)```/);
// //       const target = codeBlockMatch ? codeBlockMatch[1] : fullText;

// //       // 2️⃣ 먼저 진짜 JSON 배열 형태 [ {...}, {...} ] 시도
// //       const arrayMatch = target.match(/\[\s*\{[\s\S]*\}\s*\]/);
// //       if (arrayMatch) {
// //         try {
// //           const arr = JSON.parse(arrayMatch[0]) as AIScheduleItem[];
// //           if (Array.isArray(arr) && arr.length > 0) {
// //             return arr;
// //           }
// //         } catch (e) {
// //           console.warn("[schedule JSON array parse failed]", e);
// //         }
// //       }

// //       // 3️⃣ fallback: `{...}, {...}, {...}` 나열된 형태
// //       const objectMatches = target.match(/\{[\s\S]*?\}/g);
// //       if (!objectMatches || objectMatches.length === 0) return null;

// //       const items: AIScheduleItem[] = [];
// //       for (const m of objectMatches) {
// //         try {
// //           const obj = JSON.parse(m) as AIScheduleItem;
// //           // 최소한 visitOrder, lat, lng 있는 것만 일정으로 인정
// //           if (
// //             typeof obj.visitOrder === "number" &&
// //             typeof obj.lat === "number" &&
// //             typeof obj.lng === "number"
// //           ) {
// //             items.push(obj);
// //           }
// //         } catch {
// //           // 하나 실패해도 나머지는 계속 시도
// //         }
// //       }

// //       if (items.length === 0) return null;
// //       return items;
// //     },
// //     []
// //   );

// //   // ✅ 후보(candidates)가 세팅되면: 대화 세션 생성 + 첫 인사 메시지 띄우기
// //   useEffect(() => {
// //     if (!tripId || candidates.length === 0) return;

// //     // 후보 바뀌면 새 대화로 간주
// //     setMessages([]);
// //     setConversationId(null);
// //     setLastScheduleItems(null);

// //     // 이전 스트림 있으면 종료
// //     if (eventSourceRef.current) {
// //       eventSourceRef.current.close();
// //       eventSourceRef.current = null;
// //     }

// //     const wishlistIds = candidates
// //       .map((p: any) => p.wishlistItemId)
// //       .filter(
// //         (id: any): id is number | string =>
// //           id !== undefined && id !== null
// //       );

// //     if (wishlistIds.length === 0) return;

// //     const createConversation = async () => {
// //       setInitializing(true);
// //       try {
// //         const res = await fetch(`/api/trips/${tripId}/ai/conversations`, {
// //           method: "POST",
// //           headers: { "Content-Type": "application/json" },
// //           credentials: "include",
// //           body: JSON.stringify({
// //             selectedWishlistIds: wishlistIds,
// //           }),
// //         });

// //         if (!res.ok) {
// //           const text = await res.text();
// //           console.error("[AI CONVERSATION INIT ERROR]", res.status, text);
// //           setMessages([
// //             {
// //               role: "ai",
// //               text:
// //                 "AI 대화 세션을 생성하는 데 실패했어요. 잠시 후 다시 시도해 주세요 😢",
// //             },
// //           ]);
// //           return;
// //         }

// //         const data: ConversationInitResponse = await res.json();

// //         if (data.conversationId === undefined || data.conversationId === null) {
// //           console.warn("[AI] conversationId가 응답에 없어요:", data);
// //         } else {
// //           setConversationId(data.conversationId);
// //         }

// //         const firstText = data.initialMessage?.content;
// //         if (firstText) {
// //           setMessages([
// //             {
// //               role: "ai",
// //               text: firstText,
// //             },
// //           ]);
// //         }
// //       } catch (err) {
// //         console.error("[AI CONVERSATION INIT ERROR]", err);
// //         setMessages([
// //           {
// //             role: "ai",
// //             text:
// //               "AI와의 대화를 시작하는 데 실패했어요. 네트워크 상태를 확인해 주세요 😢",
// //           },
// //         ]);
// //       } finally {
// //         setInitializing(false);
// //       }
// //     };

// //     createConversation();
// //   }, [tripId, candidates]);

// //   // 🧠 특정 대화(conversation)의 "마지막 AI 메시지 id" 가져오기
// //   async function fetchLastAiMessageId(): Promise<number | null> {
// //     if (!conversationId) return null;

// //     try {
// //       const res = await fetch(
// //         `/api/trips/${tripId}/ai/conversations/${conversationId}`,
// //         {
// //           method: "GET",
// //           credentials: "include",
// //         }
// //       );

// //       if (!res.ok) {
// //         console.error(
// //           "[GET CONVERSATION DETAIL ERROR]",
// //           res.status,
// //           await res.text()
// //         );
// //         return null;
// //       }

// //       const data = await res.json() as {
// //         messages?: { id: number; role: string; content: string }[];
// //       };

// //       const aiMessages = (data.messages ?? []).filter(
// //         (m) => m.role === "AI"
// //       );
// //       if (aiMessages.length === 0) return null;

// //       const last = aiMessages[aiMessages.length - 1];
// //       return last.id;
// //     } catch (err) {
// //       console.error("[GET CONVERSATION DETAIL ERROR]", err);
// //       return null;
// //     }
// //   }

// //   // ✅ "이 일정으로 확정하기" 버튼 클릭
// //   async function handleApplySchedule() {
// //     if (!conversationId || !lastScheduleItems || !travelDate) return;

// //     setApplying(true);
// //     try {
// //       const aiMessageId = await fetchLastAiMessageId();
// //       if (!aiMessageId) {
// //         alert("일정을 포함한 AI 메시지를 찾지 못했어요 😢");
// //         return;
// //       }

// //       const wishlistIds = lastScheduleItems
// //         .map((i) => i.wishlistId)
// //         .filter((id): id is number => typeof id === "number");

// //       const body: any = {
// //         travelDate,
// //         aiMessageId,
// //       };
// //       if (wishlistIds.length > 0) {
// //         body.wishListIds = wishlistIds; // 🔥 백엔드 스펙에 맞게 key 이름 확인 (wishListIds / wishlistIds)
// //       }

// //       const res = await fetch(
// //         `/api/trips/${tripId}/ai/conversations/${conversationId}/apply-schedules`,
// //         {
// //           method: "POST",
// //           headers: { "Content-Type": "application/json" },
// //           credentials: "include",
// //           body: JSON.stringify(body),
// //         }
// //       );

// //       if (!res.ok) {
// //         console.error(
// //           "[APPLY SCHEDULES ERROR]",
// //           res.status,
// //           await res.text()
// //         );
// //         alert("일정 확정에 실패했어요. 잠시 후 다시 시도해 주세요 😢");
// //         return;
// //       }

// //       alert("오늘 일정이 확정되었어요! 🎉");
// //       onSchedulesApplied?.();
// //     } catch (err) {
// //       console.error("[APPLY SCHEDULES ERROR]", err);
// //       alert("네트워크 오류로 일정 확정에 실패했어요 😢");
// //     } finally {
// //       setApplying(false);
// //     }
// //   }

// //   // ✅ 유저가 채팅 입력 후 전송할 때
// //   async function handleSend(e: React.FormEvent) {
// //     e.preventDefault();
// //     if (!input.trim() || sending) return;

// //     if (conversationId == null) {
// //       alert("AI가 아직 준비 중이에요. 잠시만 기다려 주세요 🙏");
// //       return;
// //     }

// //     const userMsg: Message = { role: "user", text: input };
// //     setMessages((prev) => [...prev, userMsg]);
// //     setInput("");
// //     setSending(true);
// //     scheduleAppliedRef.current = false;
// //     setLastScheduleItems(null); // 새 요청 시작했으니 이전 일정은 초기화

// //     // JSON 로딩 상태 초기화
// //     scheduleLoadingRef.current = false;
// //     onScheduleLoadingChange?.(false);

// //     // 혹시 이전 스트림 열려 있으면 닫기
// //     if (eventSourceRef.current) {
// //       eventSourceRef.current.close();
// //       eventSourceRef.current = null;
// //     }

// //     try {
// //       const url = `/api/trips/${tripId}/ai/conversations/${conversationId}/stream?message=${encodeURIComponent(
// //         userMsg.text
// //       )}`;

// //       const es = new EventSource(url, { withCredentials: true });
// //       eventSourceRef.current = es;

// //       let fullText = "";
// //       let aiText = "";

// //       // 먼저 빈 AI 말풍선 하나 추가하고 index 기억
// //       setMessages((prev) => {
// //         const idx = prev.length;
// //         aiIndexRef.current = idx;
// //         return [...prev, { role: "ai", text: "" }];
// //       });

// //       // 🔥 백엔드가 보내는 event: CHAT 처리
// //       es.addEventListener("CHAT", (rawEvent) => {
// //         const event = rawEvent as MessageEvent;
// //         try {
// //           const parsed = JSON.parse(event.data) as {
// //             index: number;
// //             text: string;
// //           };

// //           const chunk = parsed.text ?? "";
// //           fullText += chunk;
// //           aiText += chunk;

// //           // 1) 채팅창에 실시간으로 글자 붙이기
// //           setMessages((prev) => {
// //             if (prev.length === 0) return prev;
// //             const copy = [...prev];
// //             const idx =
// //               aiIndexRef.current != null
// //                 ? aiIndexRef.current
// //                 : copy.length - 1;
// //             copy[idx] = { ...copy[idx], text: aiText };
// //             return copy;
// //           });

// //           // 1-1) JSON 시작 감지 → 로딩 ON (한 번만)
// //           if (
// //             !scheduleLoadingRef.current &&
// //             onScheduleLoadingChange &&
// //             (fullText.includes("```json") || fullText.includes('"visitOrder"'))
// //           ) {
// //             scheduleLoadingRef.current = true;
// //             onScheduleLoadingChange(true);
// //           }

// //           // 2) 일정 JSON이 보이면 한 번만 콜백 호출 + lastScheduleItems 저장
// //           if (!scheduleAppliedRef.current && onScheduleFromAI) {
// //             const items = extractScheduleItems(fullText);
// //             if (items && items.length > 0) {
// //               scheduleAppliedRef.current = true;
// //               console.log("[DEBUG] onScheduleFromAI items =", items);
// //               onScheduleFromAI(items);
// //               setLastScheduleItems(items);
// //               // ✅ 여기서는 로딩을 끄지 않음
// //               // → 지도 쪽(handleScheduleFromAI)에서 애니메이션 끝날 때 false 처리
// //             }
// //           }
// //         } catch (e) {
// //           console.warn("[CHAT event parse error]", e);
// //         }
// //       });

// //       // 🔚 백엔드가 보내는 event: DONE 처리
// //       es.addEventListener("DONE", () => {
// //         es.close();
// //         eventSourceRef.current = null;
// //         setSending(false);

// //         // DONE인데 일정 파싱에 실패한 경우 → 로딩 강제 OFF
// //         if (!scheduleAppliedRef.current && scheduleLoadingRef.current) {
// //           scheduleLoadingRef.current = false;
// //           onScheduleLoadingChange?.(false);
// //         }
// //       });

// //       es.onerror = (err) => {
// //         console.error("[AI STREAM ERROR]", err);
// //         es.close();
// //         eventSourceRef.current = null;
// //         setSending(false);

// //         // 에러 발생 시 로딩도 OFF
// //         if (scheduleLoadingRef.current) {
// //           scheduleLoadingRef.current = false;
// //           onScheduleLoadingChange?.(false);
// //         }

// //         // 그래도 뭔가 쌓인 게 없으면 에러 메시지 추가
// //         if (!aiText) {
// //           setMessages((prev) => [
// //             ...prev,
// //             {
// //               role: "ai",
// //               text:
// //                 "AI 응답 스트리밍 중 오류가 발생했어요. 잠시 후 다시 시도해 주세요 😢",
// //             },
// //           ]);
// //         }
// //       };
// //     } catch (err) {
// //       console.error("[AI CHAT ERROR]", err);
// //       setSending(false);
// //       onScheduleLoadingChange?.(false);
// //       setMessages((prev) => [
// //         ...prev,
// //         {
// //           role: "ai",
// //           text:
// //             "네트워크 오류로 AI 응답을 가져오지 못했어요. 잠시 후 다시 시도해 주세요 😢",
// //         },
// //       ]);
// //     }
// //   }

// //   return (
// //     <div className="flex flex-col h-full bg-white rounded-xl">
// //       <header className="px-4 py-3 border-b bg-white">
// //         <h2 className="font-semibold text-gray-800 text-center">
// //           AI 여행 플래너
// //         </h2>
// //         <p className="mt-1 text-[11px] text-gray-500 text-center">
// //           {tripTitle} · 선택된 장소 {candidates.length}곳
// //         </p>
// //         {initializing && (
// //           <p className="mt-1 text-[11px] text-blue-500 text-center">
// //             위시리스트를 분석해서 대화를 준비 중이에요...
// //           </p>
// //         )}

// //         {/* ✅ 일정이 파싱되어 있을 때만 확정 버튼 노출 */}
// //         {lastScheduleItems && (
// //           <button
// //             type="button"
// //             onClick={handleApplySchedule}
// //             disabled={applying}
// //             className="mt-2 w-full rounded-[8px] bg-[#008CFF] text-white text-[11px] py-2 disabled:bg-gray-300"
// //           >
// //             {applying ? "일정 확정 중..." : "이 일정으로 확정하기"}
// //           </button>
// //         )}
// //       </header>

// //       {candidates.length > 0 && (
// //         <div className="px-4 py-2 border-b bg-gray-50">
// //           <p className="text-[11px] text-gray-600">
// //             아래 장소들을 중심으로 일정을 구성해드릴게요:
// //           </p>
// //           <p className="mt-1 text-[11px] text-gray-500 line-clamp-2">
// //             {candidates.map((p) => p.name).join(" · ")}
// //           </p>
// //         </div>
// //       )}

// //       <div
// //         ref={scrollRef}
// //         className="flex-1 overflow-y-auto p-4 space-y-3 bg-white"
// //       >
// //         {messages.length === 0 && !initializing && (
// //           <p className="text-gray-400 text-sm text-center mt-8">
// //             오른쪽 위시리스트에서 장소를 선택한 뒤
// //             <br />
// //             &quot;AI 플래너에게 도움받기&quot;를 눌러보세요.
// //           </p>
// //         )}

// //         {messages.map((msg, i) => (
// //           <div
// //             key={i}
// //             className={`flex ${
// //               msg.role === "user" ? "justify-end" : "justify-start"
// //             }`}
// //           >
// //             <div
// //               className={`rounded-[10px] px-3 py-2 text-sm max-w-[75%] ${
// //                 msg.role === "user"
// //                   ? "bg-[#008CFF] text-white"
// //                   : "bg-gray-100 text-gray-800 whitespace-pre-line"
// //               }`}
// //             >
// //               {msg.text}
// //             </div>
// //           </div>
// //         ))}
// //       </div>

// //       <form onSubmit={handleSend} className="sticky bottom-0 p-3 bg-white">
// //         <div className="relative w-full">
// //           <input
// //             type="text"
// //             value={input}
// //             onChange={(e) => setInput(e.target.value)}
// //             placeholder={
// //               initializing
// //                 ? "AI가 준비 중이에요..."
// //                 : "메시지를 입력하세요..."
// //             }
// //             disabled={initializing || sending}
// //             className="w-full rounded-[10px] border px-4 py-3 pr-12 text-sm outline-none
// //                        focus:ring-2 focus:ring-[#008CFF] bg-white disabled:bg-gray-100"
// //           />

// //           <button
// //             type="submit"
// //             disabled={!input.trim() || sending || initializing}
// //             className="absolute right-2 top-1/2 -translate-y-1/2 p-2 disabled:opacity-40"
// //             aria-label="전송"
// //           >
// //             <svg
// //               width="20"
// //               height="20"
// //               viewBox="0 0 24 24"
// //               fill="none"
// //               xmlns="http://www.w3.org/2000/svg"
// //             >
// //               <path
// //                 d="M3 11l18-8-8 18-2-7-8-3z"
// //                 stroke="currentColor"
// //                 strokeWidth="1.6"
// //               />
// //             </svg>
// //           </button>
// //         </div>
// //       </form>
// //     </div>
// //   );
// // }


// "use client";

// import {
//   useState,
//   useRef,
//   useEffect,
//   useCallback,
// } from "react";
// import type { Place } from "@/app/trips/_types/place";

// type Message = {
//   role: "user" | "ai";
//   text: string;
// };

// type ConversationInitResponse = {
//   initialMessage?: {
//     role: "AI" | "USER";
//     content: string;
//   };
//   conversationId: number;
//   status: string;
// };

// // 🔥 지도 마커 찍을 때 쓰는 일정 타입
// export type AIScheduleItem = {
//   visitOrder: number;
//   wishlistId?: number;
//   placeName: string;
//   lat: number;
//   lng: number;
//   arrivalTime?: string;
//   durationMinutes?: number;
//   aiComment?: string;
// };

// type ChatbotPanelProps = {
//   tripId: string;
//   tripTitle: string;
//   travelDate: string; // ✅ apply-schedules 에 보낼 날짜
//   candidates: Place[];

//   /** 스트림 안의 일정 JSON을 파싱해서 넘겨줌 (지도 마커 용) */
//   onScheduleFromAI?: (items: AIScheduleItem[]) => void;

//   /** 일정 확정 후 상위에서 오늘 일정 다시 불러오고 싶을 때 (옵션) */
//   onSchedulesApplied?: () => void;
// };

// export default function ChatbotPanel({
//   tripId,
//   tripTitle,
//   travelDate,
//   candidates,
//   onScheduleFromAI,
//   onSchedulesApplied,
// }: ChatbotPanelProps) {
//   const [messages, setMessages] = useState<Message[]>([]);
//   const [input, setInput] = useState("");
//   const [sending, setSending] = useState(false);
//   const [conversationId, setConversationId] = useState<number | null>(null);
//   const [initializing, setInitializing] = useState(false);

//   // ✅ 마지막으로 파싱에 성공한 일정 + 그걸 확정 중인지
//   const [lastScheduleItems, setLastScheduleItems] =
//     useState<AIScheduleItem[] | null>(null);
//   const [applying, setApplying] = useState(false);

//   const scrollRef = useRef<HTMLDivElement>(null);

//   // 🔁 일정 한 번만 적용하기 위한 ref
//   const scheduleAppliedRef = useRef(false);
//   const eventSourceRef = useRef<EventSource | null>(null);
//   const aiIndexRef = useRef<number | null>(null);

//   // JSON 파싱용 전체 스트림 텍스트
//   const fullTextRef = useRef("");

//   // 새 메시지가 생기면 아래로 스크롤
//   useEffect(() => {
//     if (!scrollRef.current) return;
//     scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
//   }, [messages]);

//   // 💥 언마운트 시 SSE 정리
//   useEffect(() => {
//     return () => {
//       if (eventSourceRef.current) {
//         eventSourceRef.current.close();
//         eventSourceRef.current = null;
//       }
//     };
//   }, []);

//   // ✂️ 스트림에서 누적된 텍스트에서 JSON 일정 배열 뽑기
//   const extractScheduleItems = useCallback(
//     (fullText: string): AIScheduleItem[] | null => {
//       // 1️⃣ ```json ... ``` 블록이 있으면 그 안에서 우선 찾기
//       const codeBlockMatch = fullText.match(/```json([\s\S]*?)```/);
//       const target = codeBlockMatch ? codeBlockMatch[1] : fullText;

//       // 2️⃣ 먼저 진짜 JSON 배열 형태 [ {...}, {...} ] 시도
//       const arrayMatch = target.match(/\[\s*\{[\s\S]*\}\s*\]/);
//       if (arrayMatch) {
//         try {
//           const arr = JSON.parse(arrayMatch[0]) as AIScheduleItem[];
//           if (Array.isArray(arr) && arr.length > 0) {
//             return arr;
//           }
//         } catch (e) {
//           console.warn("[schedule JSON array parse failed]", e);
//         }
//       }

//       // 3️⃣ fallback: `{...}, {...}, {...}` 나열된 형태
//       const objectMatches = target.match(/\{[\s\S]*?\}/g);
//       if (!objectMatches || objectMatches.length === 0) return null;

//       const items: AIScheduleItem[] = [];
//       for (const m of objectMatches) {
//         try {
//           const obj = JSON.parse(m) as AIScheduleItem;
//           // 최소한 visitOrder, lat, lng 있는 것만 일정으로 인정
//           if (
//             typeof obj.visitOrder === "number" &&
//             typeof obj.lat === "number" &&
//             typeof obj.lng === "number"
//           ) {
//             items.push(obj);
//           }
//         } catch {
//           // 하나 실패해도 나머지는 계속 시도
//         }
//       }

//       if (items.length === 0) return null;
//       return items;
//     },
//     []
//   );

//   // ✅ 후보(candidates)가 세팅되면: 대화 세션 생성 + 첫 인사 메시지 띄우기
//   useEffect(() => {
//     if (!tripId || candidates.length === 0) return;

//     // 후보 바뀌면 새 대화로 간주
//     setMessages([]);
//     setConversationId(null);
//     setLastScheduleItems(null);

//     // 이전 스트림 있으면 종료
//     if (eventSourceRef.current) {
//       eventSourceRef.current.close();
//       eventSourceRef.current = null;
//     }

//     const wishlistIds = candidates
//       .map((p: any) => p.wishlistItemId)
//       .filter(
//         (id: any): id is number | string => id !== undefined && id !== null
//       );

//     if (wishlistIds.length === 0) return;

//     const createConversation = async () => {
//       setInitializing(true);
//       try {
//         const res = await fetch(`/api/trips/${tripId}/ai/conversations`, {
//           method: "POST",
//           headers: { "Content-Type": "application/json" },
//           credentials: "include",
//           body: JSON.stringify({
//             selectedWishlistIds: wishlistIds,
//           }),
//         });

//         if (!res.ok) {
//           const text = await res.text();
//           console.error("[AI CONVERSATION INIT ERROR]", res.status, text);
//           setMessages([
//             {
//               role: "ai",
//               text:
//                 "AI 대화 세션을 생성하는 데 실패했어요. 잠시 후 다시 시도해 주세요 😢",
//             },
//           ]);
//           return;
//         }

//         const data: ConversationInitResponse = await res.json();

//         if (
//           data.conversationId === undefined ||
//           data.conversationId === null
//         ) {
//           console.warn("[AI] conversationId가 응답에 없어요:", data);
//         } else {
//           setConversationId(data.conversationId);
//         }

//         const firstText = data.initialMessage?.content;
//         if (firstText) {
//           setMessages([
//             {
//               role: "ai",
//               text: firstText,
//             },
//           ]);
//         }
//       } catch (err) {
//         console.error("[AI CONVERSATION INIT ERROR]", err);
//         setMessages([
//           {
//             role: "ai",
//             text:
//               "AI와의 대화를 시작하는 데 실패했어요. 네트워크 상태를 확인해 주세요 😢",
//           },
//         ]);
//       } finally {
//         setInitializing(false);
//       }
//     };

//     createConversation();
//   }, [tripId, candidates]);

//   // 🧠 특정 대화(conversation)의 "마지막 AI 메시지 id" 가져오기
//   async function fetchLastAiMessageId(): Promise<number | null> {
//     if (!conversationId) return null;

//     try {
//       const res = await fetch(
//         `/api/trips/${tripId}/ai/conversations/${conversationId}`,
//         {
//           method: "GET",
//           credentials: "include",
//         }
//       );

//       if (!res.ok) {
//         console.error(
//           "[GET CONVERSATION DETAIL ERROR]",
//           res.status,
//           await res.text()
//         );
//         return null;
//       }

//       const data = (await res.json()) as {
//         messages?: { id: number; role: string; content: string }[];
//       };

//       const aiMessages = (data.messages ?? []).filter(
//         (m) => m.role === "AI"
//       );
//       if (aiMessages.length === 0) return null;

//       const last = aiMessages[aiMessages.length - 1];
//       return last.id;
//     } catch (err) {
//       console.error("[GET CONVERSATION DETAIL ERROR]", err);
//       return null;
//     }
//   }

//   // ✅ "이 일정으로 확정하기" 버튼 클릭
//   async function handleApplySchedule() {
//     if (!conversationId || !lastScheduleItems || !travelDate) return;

//     setApplying(true);
//     try {
//       const aiMessageId = await fetchLastAiMessageId();
//       if (!aiMessageId) {
//         alert("일정을 포함한 AI 메시지를 찾지 못했어요 😢");
//         return;
//       }

//       const wishlistIds = lastScheduleItems
//         .map((i) => i.wishlistId)
//         .filter((id): id is number => typeof id === "number");

//       const body: any = {
//         travelDate,
//         aiMessageId,
//       };
//       if (wishlistIds.length > 0) {
//         body.wishListIds = wishlistIds; // 🔥 백엔드 스펙에 맞게 key 이름 확인
//       }

//       const res = await fetch(
//         `/api/trips/${tripId}/ai/conversations/${conversationId}/apply-schedules`,
//         {
//           method: "POST",
//           headers: { "Content-Type": "application/json" },
//           credentials: "include",
//           body: JSON.stringify(body),
//         }
//       );

//       if (!res.ok) {
//         console.error(
//           "[APPLY SCHEDULES ERROR]",
//           res.status,
//           await res.text()
//         );
//         alert("일정 확정에 실패했어요. 잠시 후 다시 시도해 주세요 😢");
//         return;
//       }

//       alert("오늘 일정이 확정되었어요! 🎉");
//       onSchedulesApplied?.();
//     } catch (err) {
//       console.error("[APPLY SCHEDULES ERROR]", err);
//       alert("네트워크 오류로 일정 확정에 실패했어요 😢");
//     } finally {
//       setApplying(false);
//     }
//   }

//   // ✅ 유저가 채팅 입력 후 전송할 때
//   async function handleSend(e: React.FormEvent) {
//     e.preventDefault();
//     if (!input.trim() || sending) return;

//     if (conversationId == null) {
//       alert("AI가 아직 준비 중이에요. 잠시만 기다려 주세요 🙏");
//       return;
//     }

//     const userMsg: Message = { role: "user", text: input };
//     setMessages((prev) => [...prev, userMsg]);
//     setInput("");
//     setSending(true);
//     scheduleAppliedRef.current = false;
//     setLastScheduleItems(null); // 새 요청 시작했으니 이전 일정은 초기화
//     fullTextRef.current = "";   // JSON 누적 텍스트 초기화

//     // 혹시 이전 스트림 열려 있으면 닫기
//     if (eventSourceRef.current) {
//       eventSourceRef.current.close();
//       eventSourceRef.current = null;
//     }

//     try {
//       const url = `/api/trips/${tripId}/ai/conversations/${conversationId}/stream?message=${encodeURIComponent(
//         userMsg.text
//       )}`;

//       const es = new EventSource(url, { withCredentials: true });
//       eventSourceRef.current = es;

//       let aiText = "";

//       // 먼저 빈 AI 말풍선 하나 추가하고 index 기억
//       setMessages((prev): Message[] => {
//         const idx = prev.length;
//         aiIndexRef.current = idx;
//         return [...prev, { role: "ai", text: "" }];
//       });

//       // 🔥 백엔드가 보내는 event: CHAT 처리
//       es.addEventListener("CHAT", (rawEvent) => {
//         const event = rawEvent as MessageEvent;
//         try {
//           const parsed = JSON.parse(event.data) as {
//             index: number;
//             text: string;
//           };

//           const chunk = parsed.text ?? "";

//           // JSON 파싱용 전체 텍스트는 그대로 누적
//           fullTextRef.current += chunk;

//           // 화면에 보일 텍스트에서 JSON 비슷한 덩어리는 제거
//           // (visitOrder 포함된 객체 형태를 대충 날려버리기)
//           const safeChunk = chunk.replace(
//             /\{[\s\S]*?"visitOrder"[\s\S]*?\}/g,
//             ""
//           );

//           if (safeChunk) {
//             aiText += safeChunk;

//             // 1) 채팅창에 실시간으로 글자 붙이기 (JSON은 제거된 상태)
//             setMessages((prev): Message[] => {
//               if (prev.length === 0) return prev;
//               const copy = [...prev] as Message[];
//               const idx =
//                 aiIndexRef.current != null
//                   ? aiIndexRef.current
//                   : copy.length - 1;
//               copy[idx] = { ...copy[idx], text: aiText };
//               return copy;
//             });
//           }

//           // 2) 일정 JSON이 보이면 한 번만 콜백 호출 + lastScheduleItems 저장
//           if (!scheduleAppliedRef.current && onScheduleFromAI) {
//             const items = extractScheduleItems(fullTextRef.current);
//             if (items && items.length > 0) {
//               scheduleAppliedRef.current = true;
//               console.log("[DEBUG] onScheduleFromAI items =", items);
//               onScheduleFromAI(items);
//               setLastScheduleItems(items);
//             }
//           }
//         } catch (e) {
//           console.warn("[CHAT event parse error]", e);
//         }
//       });

//       // 🔚 백엔드가 보내는 event: DONE 처리
//       es.addEventListener("DONE", () => {
//         es.close();
//         eventSourceRef.current = null;
//         setSending(false);
//       });

//       es.onerror = (err) => {
//         console.error("[AI STREAM ERROR]", err);
//         es.close();
//         eventSourceRef.current = null;
//         setSending(false);

//         // 그래도 뭔가 쌓인 게 없으면 에러 메시지 추가
//         if (!aiText) {
//           setMessages((prev) => [
//             ...prev,
//             {
//               role: "ai",
//               text:
//                 "AI 응답 스트리밍 중 오류가 발생했어요. 잠시 후 다시 시도해 주세요 😢",
//             },
//           ]);
//         }
//       };
//     } catch (err) {
//       console.error("[AI CHAT ERROR]", err);
//       setSending(false);
//       setMessages((prev) => [
//         ...prev,
//         {
//           role: "ai",
//           text:
//             "네트워크 오류로 AI 응답을 가져오지 못했어요. 잠시 후 다시 시도해 주세요 😢",
//         },
//       ]);
//     }
//   }

//   return (
//     <div className="flex flex-col h-full bg-white rounded-xl">
//       <header className="px-4 py-3 border-b bg-white">
//         <h2 className="font-semibold text-gray-800 text-center">
//           AI 여행 플래너
//         </h2>
//         <p className="mt-1 text-[11px] text-gray-500 text-center">
//           {tripTitle} · 선택된 장소 {candidates.length}곳
//         </p>
//         {initializing && (
//           <p className="mt-1 text-[11px] text-blue-500 text-center">
//             위시리스트를 분석해서 대화를 준비 중이에요...
//           </p>
//         )}

//         {/* ✅ 일정이 파싱되어 있을 때만 확정 버튼 노출 */}
//         {lastScheduleItems && (
//           <button
//             type="button"
//             onClick={handleApplySchedule}
//             disabled={applying}
//             className="mt-2 w-full rounded-[8px] bg-[#008CFF] text-white text-[11px] py-2 disabled:bg-gray-300"
//           >
//             {applying ? "일정 확정 중..." : "이 일정으로 확정하기"}
//           </button>
//         )}
//       </header>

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
//         {messages.length === 0 && !initializing && (
//           <p className="text-gray-400 text-sm text-center mt-8">
//             오른쪽 위시리스트에서 장소를 선택한 뒤
//             <br />
//             &quot;AI 플래너에게 도움받기&quot;를 눌러보세요.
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
//               initializing
//                 ? "AI가 준비 중이에요..."
//                 : "메시지를 입력하세요..."
//             }
//             disabled={initializing || sending}
//             className="w-full rounded-[10px] border px-4 py-3 pr-12 text-sm outline-none
//                        focus:ring-2 focus:ring-[#008CFF] bg-white disabled:bg-gray-100"
//           />

//           <button
//             type="submit"
//             disabled={!input.trim() || sending || initializing}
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

// 🔥 지도 마커 찍을 때 쓰는 일정 타입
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
  tripTitle: string;
  travelDate: string; // ✅ apply-schedules 에 보낼 날짜
  candidates: Place[];

  /** 스트림 안의 일정 JSON을 파싱해서 넘겨줌 (지도 마커 용) */
  onScheduleFromAI?: (items: AIScheduleItem[]) => void;

  /** 일정 확정 후 상위에서 오늘 일정 다시 불러오고 싶을 때 (옵션) */
  onSchedulesApplied?: () => void;
};

export default function ChatbotPanel({
  tripId,
  tripTitle,
  travelDate,
  candidates,
  onScheduleFromAI,
  onSchedulesApplied,
}: ChatbotPanelProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [conversationId, setConversationId] = useState<number | null>(null);
  const [initializing, setInitializing] = useState(false);

  // ✅ 마지막으로 파싱에 성공한 일정 + 그걸 확정 중인지
  const [lastScheduleItems, setLastScheduleItems] =
    useState<AIScheduleItem[] | null>(null);
  const [applying, setApplying] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);

  // 🔁 일정 한 번만 적용하기 위한 ref
  const scheduleAppliedRef = useRef(false);
  const eventSourceRef = useRef<EventSource | null>(null);
  const aiIndexRef = useRef<number | null>(null);

  // JSON 파싱용 전체 스트림 텍스트
  const fullTextRef = useRef("");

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
      // 1️⃣ ```json ... ``` 블록이 있으면 그 안에서 우선 찾기
      const codeBlockMatch = fullText.match(/```json([\s\S]*?)```/);
      const target = codeBlockMatch ? codeBlockMatch[1] : fullText;

      // 2️⃣ 먼저 진짜 JSON 배열 형태 [ {...}, {...} ] 시도
      const arrayMatch = target.match(/\[\s*\{[\s\S]*\}\s*\]/);
      if (arrayMatch) {
        try {
          const arr = JSON.parse(arrayMatch[0]) as AIScheduleItem[];
          if (Array.isArray(arr) && arr.length > 0) {
            return arr;
          }
        } catch (e) {
          console.warn("[schedule JSON array parse failed]", e);
        }
      }

      // 3️⃣ fallback: `{...}, {...}, {...}` 나열된 형태
      const objectMatches = target.match(/\{[\s\S]*?\}/g);
      if (!objectMatches || objectMatches.length === 0) return null;

      const items: AIScheduleItem[] = [];
      for (const m of objectMatches) {
        try {
          const obj = JSON.parse(m) as AIScheduleItem;
          // 최소한 visitOrder, lat, lng 있는 것만 일정으로 인정
          if (
            typeof obj.visitOrder === "number" &&
            typeof obj.lat === "number" &&
            typeof obj.lng === "number"
          ) {
            items.push(obj);
          }
        } catch {
          // 하나 실패해도 나머지는 계속 시도
        }
      }

      if (items.length === 0) return null;
      return items;
    },
    []
  );

  // ✅ 후보(candidates)가 세팅되면: 대화 세션 생성 + 첫 인사 메시지 띄우기
  useEffect(() => {
    if (!tripId || candidates.length === 0) return;

    // 후보 바뀌면 새 대화로 간주
    setMessages([]);
    setConversationId(null);
    setLastScheduleItems(null);

    // 이전 스트림 있으면 종료
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }

    const wishlistIds = candidates
      .map((p: any) => p.wishlistItemId)
      .filter(
        (id: any): id is number | string => id !== undefined && id !== null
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

        if (
          data.conversationId === undefined ||
          data.conversationId === null
        ) {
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

  // 🧠 특정 대화(conversation)의 "마지막 AI 메시지 id" 가져오기
  async function fetchLastAiMessageId(): Promise<number | null> {
    if (!conversationId) return null;

    try {
      const res = await fetch(
        `/api/trips/${tripId}/ai/conversations/${conversationId}`,
        {
          method: "GET",
          credentials: "include",
        }
      );

      if (!res.ok) {
        console.error(
          "[GET CONVERSATION DETAIL ERROR]",
          res.status,
          await res.text()
        );
        return null;
      }

      const data = (await res.json()) as {
        messages?: { id: number; role: string; content: string }[];
      };

      const aiMessages = (data.messages ?? []).filter(
        (m) => m.role === "AI"
      );
      if (aiMessages.length === 0) return null;

      const last = aiMessages[aiMessages.length - 1];
      return last.id;
    } catch (err) {
      console.error("[GET CONVERSATION DETAIL ERROR]", err);
      return null;
    }
  }

  // ✅ "이 일정으로 확정하기" 버튼 클릭
  async function handleApplySchedule() {
    if (!conversationId || !lastScheduleItems || !travelDate) return;

    setApplying(true);
    try {
      const aiMessageId = await fetchLastAiMessageId();
      if (!aiMessageId) {
        alert("일정을 포함한 AI 메시지를 찾지 못했어요 😢");
        return;
      }

      const wishlistIds = lastScheduleItems
        .map((i) => i.wishlistId)
        .filter((id): id is number => typeof id === "number");

      const body: any = {
        travelDate,
        aiMessageId,
      };
      if (wishlistIds.length > 0) {
        body.wishListIds = wishlistIds; // 🔥 백엔드 스펙에 맞게 key 이름 확인
      }

      const res = await fetch(
        `/api/trips/${tripId}/ai/conversations/${conversationId}/apply-schedules`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(body),
        }
      );

      if (!res.ok) {
        console.error(
          "[APPLY SCHEDULES ERROR]",
          res.status,
          await res.text()
        );
        alert("일정 확정에 실패했어요. 잠시 후 다시 시도해 주세요 😢");
        return;
      }

      alert("오늘 일정이 확정되었어요! 🎉");
      onSchedulesApplied?.();
    } catch (err) {
      console.error("[APPLY SCHEDULES ERROR]", err);
      alert("네트워크 오류로 일정 확정에 실패했어요 😢");
    } finally {
      setApplying(false);
    }
  }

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
    setLastScheduleItems(null); // 새 요청 시작했으니 이전 일정은 초기화
    fullTextRef.current = ""; // JSON 누적 텍스트 초기화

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

      let aiText = "";

      // 먼저 빈 AI 말풍선 하나 추가하고 index 기억
      setMessages((prev): Message[] => {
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

          // JSON 파싱용 전체 텍스트는 그대로 누적
          fullTextRef.current += chunk;

          // 화면에 보일 텍스트에서 JSON/쉼표 덩어리는 제거
          let safeChunk = chunk;

          // 1) visitOrder 같은 일정 JSON이 들어간 chunk는 UI에서 숨김
          if (/"visitOrder"\s*:/.test(safeChunk)) {
            safeChunk = "";
          }

          // 2) 대체로 JSON/배열 형태만 있는 chunk도 숨김
          if (/^[\s\[\]\{\}",0-9:.\-]+$/.test(safeChunk)) {
            safeChunk = "";
          }

          // 3) 남은 게 쉼표/공백만이면 버리기 (`, , ,` 방지)
          if (/^[\s,]+$/.test(safeChunk)) {
            safeChunk = "";
          }

          if (safeChunk) {
            aiText += safeChunk;

            // 1) 채팅창에 실시간으로 글자 붙이기 (JSON은 제거된 상태)
            setMessages((prev): Message[] => {
              if (prev.length === 0) return prev;
              const copy = [...prev];
              const idx =
                aiIndexRef.current != null
                  ? aiIndexRef.current
                  : copy.length - 1;
              const current = copy[idx];

              copy[idx] = {
                ...current,
                text: aiText,
              };
              return copy;
            });
          }

          // 2) 일정 JSON이 보이면 한 번만 콜백 호출 + lastScheduleItems 저장
          if (!scheduleAppliedRef.current && onScheduleFromAI) {
            const items = extractScheduleItems(fullTextRef.current);
            if (items && items.length > 0) {
              scheduleAppliedRef.current = true;
              console.log("[DEBUG] onScheduleFromAI items =", items);
              onScheduleFromAI(items);
              setLastScheduleItems(items);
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

        // 마지막 AI 메시지에 혹시 남아 있을 수 있는 ,,, 같은 찌꺼기 한 번 더 정리
        setMessages((prev): Message[] => {
          if (!prev.length) return prev;
          const copy = [...prev];
          const idx =
            aiIndexRef.current != null
              ? aiIndexRef.current
              : copy.length - 1;
          const msg = copy[idx];
          if (msg && msg.role === "ai") {
            copy[idx] = {
              ...msg,
              text: msg.text.replace(/[,.\s]+$/, "").trimEnd(),
            };
          }
          return copy;
        });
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
          {tripTitle} · 선택된 장소 {candidates.length}곳
        </p>
        {initializing && (
          <p className="mt-1 text-[11px] text-blue-500 text-center">
            위시리스트를 분석해서 대화를 준비 중이에요...
          </p>
        )}

        {/* ✅ 일정이 파싱되어 있을 때만 확정 버튼 노출 */}
        {lastScheduleItems && (
          <button
            type="button"
            onClick={handleApplySchedule}
            disabled={applying}
            className="mt-2 w-full rounded-[8px] bg-[#008CFF] text-white text-[11px] py-2 disabled:bg-gray-300"
          >
            {applying ? "일정 확정 중..." : "이 일정으로 확정하기"}
          </button>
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
