// // "use client";

// // import {
// //   useState,
// //   useRef,
// //   useEffect,
// //   useCallback,
// // } from "react";
// // import type { Place } from "@/app/trips/_types/place";
// // import AlertModal from "@/components/common/AlertModal"; // 경로 다르면 여기만 바꿔줘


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
// // };

// // export default function ChatbotPanel({
// //   tripId,
// //   tripTitle,
// //   travelDate,
// //   candidates,
// //   onScheduleFromAI,
// //   onSchedulesApplied,
// // }: ChatbotPanelProps) {
// //   const [messages, setMessages] = useState<Message[]>([]);
// //   const [input, setInput] = useState("");
// //   const [sending, setSending] = useState(false);
// //   const [conversationId, setConversationId] = useState<number | null>(null);
// //   const [initializing, setInitializing] = useState(false);

// //   // ✅ 마지막으로 파싱에 성공한 일정 + 그걸 확정 중인지
// //   const [lastScheduleItems, setLastScheduleItems] =
// //     useState<AIScheduleItem[] | null>(null);
// //   const [applying, setApplying] = useState(false);

// //   const [alertOpen, setAlertOpen] = useState(false);      
// //   const [alertMessage, setAlertMessage] = useState("");   


// //   const scrollRef = useRef<HTMLDivElement>(null);

// //   // 🔁 일정 한 번만 적용하기 위한 ref
// //   const scheduleAppliedRef = useRef(false);
// //   const eventSourceRef = useRef<EventSource | null>(null);
// //   const aiIndexRef = useRef<number | null>(null);

// //   // JSON 파싱용 전체 스트림 텍스트
// //   const fullTextRef = useRef("");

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
// //         (id: any): id is number | string => id !== undefined && id !== null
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

// //         if (
// //           data.conversationId === undefined ||
// //           data.conversationId === null
// //         ) {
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

// //       const data = (await res.json()) as {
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
// //         body.wishListIds = wishlistIds; // 🔥 백엔드 스펙에 맞게 key 이름 확인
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

// //       setAlertMessage("오늘 일정이 확정되었어요! 🎉");
// //       setAlertOpen(true);
// //       // alert("오늘 일정이 확정되었어요! 🎉");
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
// //     fullTextRef.current = ""; // JSON 누적 텍스트 초기화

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

// //       let aiText = "";

// //       // 먼저 빈 AI 말풍선 하나 추가하고 index 기억
// //       setMessages((prev): Message[] => {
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

// //           // JSON 파싱용 전체 텍스트는 그대로 누적
// //           fullTextRef.current += chunk;

// //           // 화면에 보일 텍스트에서 JSON/쉼표 덩어리는 제거
// //           let safeChunk = chunk;

// //           // 1) visitOrder 같은 일정 JSON이 들어간 chunk는 UI에서 숨김
// //           if (/"visitOrder"\s*:/.test(safeChunk)) {
// //             safeChunk = "";
// //           }

// //           // 2) 대체로 JSON/배열 형태만 있는 chunk도 숨김
// //           if (/^[\s\[\]\{\}",0-9:.\-]+$/.test(safeChunk)) {
// //             safeChunk = "";
// //           }

// //           // 3) 남은 게 쉼표/공백만이면 버리기 (`, , ,` 방지)
// //           if (/^[\s,]+$/.test(safeChunk)) {
// //             safeChunk = "";
// //           }

// //           if (safeChunk) {
// //             aiText += safeChunk;

// //             // 1) 채팅창에 실시간으로 글자 붙이기 (JSON은 제거된 상태)
// //             setMessages((prev): Message[] => {
// //               if (prev.length === 0) return prev;
// //               const copy = [...prev];
// //               const idx =
// //                 aiIndexRef.current != null
// //                   ? aiIndexRef.current
// //                   : copy.length - 1;
// //               const current = copy[idx];

// //               copy[idx] = {
// //                 ...current,
// //                 text: aiText,
// //               };
// //               return copy;
// //             });
// //           }

// //           // 2) 일정 JSON이 보이면 한 번만 콜백 호출 + lastScheduleItems 저장
// //           if (!scheduleAppliedRef.current && onScheduleFromAI) {
// //             const items = extractScheduleItems(fullTextRef.current);
// //             if (items && items.length > 0) {
// //               scheduleAppliedRef.current = true;
// //               console.log("[DEBUG] onScheduleFromAI items =", items);
// //               onScheduleFromAI(items);
// //               setLastScheduleItems(items);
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

// //         // 마지막 AI 메시지에 혹시 남아 있을 수 있는 ,,, 같은 찌꺼기 한 번 더 정리
// //         setMessages((prev): Message[] => {
// //           if (!prev.length) return prev;
// //           const copy = [...prev];
// //           const idx =
// //             aiIndexRef.current != null
// //               ? aiIndexRef.current
// //               : copy.length - 1;
// //           const msg = copy[idx];
// //           if (msg && msg.role === "ai") {
// //             copy[idx] = {
// //               ...msg,
// //               text: msg.text.replace(/[,.\s]+$/, "").trimEnd(),
// //             };
// //           }
// //           return copy;
// //         });
// //       });

// //       es.onerror = (err) => {
// //         console.error("[AI STREAM ERROR]", err);
// //         es.close();
// //         eventSourceRef.current = null;
// //         setSending(false);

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

// //       <AlertModal
// //         open={alertOpen}
// //         description={alertMessage}
// //         onClose={() => setAlertOpen(false)}
// //       />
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
// import AlertModal from "@/components/common/AlertModal"; // 경로 다르면 여기만 바꿔줘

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

// type ScheduleCandidate = {
//   messageIndex: number; // 일정이 담긴 AI 메시지 인덱스
//   items: AIScheduleItem[];
//   aiMessageId: number | null;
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

//   // ✅ 일정 후보들 (각 AI 말풍선 기준)
//   const [scheduleCandidates, setScheduleCandidates] = useState<ScheduleCandidate[]>([]);
//   const [applying, setApplying] = useState(false);
//   const [applyingIndex, setApplyingIndex] = useState<number | null>(null);

//   const [alertOpen, setAlertOpen] = useState(false);
//   const [alertMessage, setAlertMessage] = useState("");

//   const scrollRef = useRef<HTMLDivElement>(null);

//   // 🔁 한 스트림에서 일정 한 번만 파싱하기 위한 ref
//   const scheduleAppliedRef = useRef(false);
//   // 현재 스트림에서 마지막으로 파싱한 일정 (DONE 시점에 messageIndex + aiMessageId랑 묶어서 저장)
//   const latestScheduleItemsRef = useRef<AIScheduleItem[] | null>(null);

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

//       // 3️⃣ fallback: {...}, {...}, {...} 나열된 형태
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
//     setScheduleCandidates([]);
//     latestScheduleItemsRef.current = null;
//     scheduleAppliedRef.current = false;

//     // 이전 스트림 있으면 종료
//     if (eventSourceRef.current) {
//       eventSourceRef.current.close();
//       eventSourceRef.current = null;
//     }

//     const wishlistIds = candidates
//       .map((p: any) => p.wishlistItemId)
//       .filter((id: any): id is number | string => id !== undefined && id !== null);

//     if (wishlistIds.length === 0) return;

//     const createConversation = async () => {
//       setInitializing(true);
//       try {
//         const res = await fetch(`/api/trips/${tripId}/ai/conversations`, {
//           method: "POST",
//           headers: { "Content-Type": "application/json" },
//           credentials: "include",
//           body: JSON.stringify({ selectedWishlistIds: wishlistIds }),
//         });

//         if (!res.ok) {
//           const text = await res.text();
//           console.error("[AI CONVERSATION INIT ERROR]", res.status, text);
//           setMessages([
//             {
//               role: "ai",
//               text: "AI 대화 세션을 생성하는 데 실패했어요. 잠시 후 다시 시도해 주세요 😢",
//             },
//           ]);
//           return;
//         }

//         const data: ConversationInitResponse = await res.json();
//         if (data.conversationId === undefined || data.conversationId === null) {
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
//             text: "AI와의 대화를 시작하는 데 실패했어요. 네트워크 상태를 확인해 주세요 😢",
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

//       const aiMessages = (data.messages ?? []).filter((m) => m.role === "AI");
//       if (aiMessages.length === 0) return null;
//       const last = aiMessages[aiMessages.length - 1];
//       return last.id;
//     } catch (err) {
//       console.error("[GET CONVERSATION DETAIL ERROR]", err);
//       return null;
//     }
//   }

//   // ✅ "이 일정으로 확정하기" 버튼 클릭 (특정 말풍선용)
//   async function handleApplySchedule(candidate: ScheduleCandidate) {
//     if (!conversationId || !candidate.items || !travelDate) return;

//     setApplying(true);
//     setApplyingIndex(candidate.messageIndex);

//     try {
//       const aiMessageId =
//         candidate.aiMessageId ?? (await fetchLastAiMessageId());

//       if (!aiMessageId) {
//         alert("일정을 포함한 AI 메시지를 찾지 못했어요 😢");
//         return;
//       }

//       const wishlistIds = candidate.items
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

//       setAlertMessage("오늘 일정이 확정되었어요! 🎉");
//       setAlertOpen(true);
//       onSchedulesApplied?.();
//     } catch (err) {
//       console.error("[APPLY SCHEDULES ERROR]", err);
//       alert("네트워크 오류로 일정 확정에 실패했어요 😢");
//     } finally {
//       setApplying(false);
//       setApplyingIndex(null);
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

//     // 새 요청마다 이 스트림에서의 일정 파싱 상태 초기화
//     scheduleAppliedRef.current = false;
//     latestScheduleItemsRef.current = null;
//     fullTextRef.current = "";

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

//           // 화면에 보일 텍스트에서 JSON/쉼표 덩어리는 제거
//           let safeChunk = chunk;

//           // 1) visitOrder 같은 일정 JSON이 들어간 chunk는 UI에서 숨김
//           if (/"visitOrder"\s*:/.test(safeChunk)) {
//             safeChunk = "";
//           }

//           // 2) 대체로 JSON/배열 형태만 있는 chunk도 숨김
//           if (/^[\s\[\]\{\}",0-9:.\-]+$/.test(safeChunk)) {
//             safeChunk = "";
//           }

//           // 3) 남은 게 쉼표/공백만이면 버리기 (, , , 방지)
//           if (/^[\s,]+$/.test(safeChunk)) {
//             safeChunk = "";
//           }

//           if (safeChunk) {
//             aiText += safeChunk;

//             // 1) 채팅창에 실시간으로 글자 붙이기 (JSON은 제거된 상태)
//             setMessages((prev): Message[] => {
//               if (prev.length === 0) return prev;
//               const copy = [...prev];
//               const idx =
//                 aiIndexRef.current != null
//                   ? aiIndexRef.current
//                   : copy.length - 1;
//               const current = copy[idx];
//               copy[idx] = {
//                 ...current,
//                 text: aiText,
//               };
//               return copy;
//             });
//           }

//           // 2) 일정 JSON이 보이면 한 번만 콜백 호출 + latestScheduleItems 저장
//           if (!scheduleAppliedRef.current && onScheduleFromAI) {
//             const items = extractScheduleItems(fullTextRef.current);
//             if (items && items.length > 0) {
//               scheduleAppliedRef.current = true;
//               console.log("[DEBUG] onScheduleFromAI items =", items);
//               onScheduleFromAI(items);
//               latestScheduleItemsRef.current = items;
//             }
//           }
//         } catch (e) {
//           console.warn("[CHAT event parse error]", e);
//         }
//       });

//       // 🔚 백엔드가 보내는 event: DONE 처리
//       es.addEventListener("DONE", async () => {
//         es.close();
//         eventSourceRef.current = null;
//         setSending(false);

//         // 마지막 AI 메시지에 혹시 남아 있을 수 있는 ,,, 같은 찌꺼기 한 번 더 정리
//         setMessages((prev): Message[] => {
//           if (!prev.length) return prev;
//           const copy = [...prev];
//           const idx =
//             aiIndexRef.current != null ? aiIndexRef.current : copy.length - 1;
//           const msg = copy[idx];
//           if (msg && msg.role === "ai") {
//             copy[idx] = {
//               ...msg,
//               text: msg.text.replace(/[,.\s]+$/, "").trimEnd(),
//             };
//           }
//           return copy;
//         });

//         // ✅ 이 스트림에서 일정이 파싱된 상태라면, 해당 말풍선 인덱스 + aiMessageId랑 묶어서 후보 추가
//         const items = latestScheduleItemsRef.current;
//         const msgIndex = aiIndexRef.current;

//         if (items && msgIndex != null) {
//           try {
//             const aiMessageId = await fetchLastAiMessageId();
//             setScheduleCandidates((prev) => [
//               ...prev,
//               {
//                 messageIndex: msgIndex,
//                 items,
//                 aiMessageId,
//               },
//             ]);
//           } catch (err) {
//             console.warn("[DONE] fetchLastAiMessageId error", err);
//             setScheduleCandidates((prev) => [
//               ...prev,
//               {
//                 messageIndex: msgIndex,
//                 items,
//                 aiMessageId: null,
//               },
//             ]);
//           } finally {
//             latestScheduleItemsRef.current = null;
//           }
//         }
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
//               text: "AI 응답 스트리밍 중 오류가 발생했어요. 잠시 후 다시 시도해 주세요 😢",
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
//           text: "네트워크 오류로 AI 응답을 가져오지 못했어요. 잠시 후 다시 시도해 주세요 😢",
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
//             오른쪽 위시리스트에서 장소를 선택한 뒤 <br />
//             &quot;AI 플래너에게 도움받기&quot;를 눌러보세요.
//           </p>
//         )}

//         {messages.map((msg, i) => {
//           const candidate = scheduleCandidates.find(
//             (c) => c.messageIndex === i
//           );
//           const isUser = msg.role === "user";

//           return (
//             <div
//               key={i}
//               className={`flex ${isUser ? "justify-end" : "justify-start"}`}
//             >
//               <div
//                 className={`flex items-end gap-2 ${
//                   isUser ? "flex-row-reverse" : ""
//                 }`}
//               >
//                 <div
//                   className={`rounded-[10px] px-3 py-2 text-sm max-w-[75%] ${
//                     isUser
//                       ? "bg-[#008CFF] text-white"
//                       : "bg-gray-100 text-gray-800 whitespace-pre-line"
//                   }`}
//                 >
//                   {msg.text}
//                 </div>

//                 {/* 🟦 AI 메시지 중 일정이 있는 말풍선 옆에만 버튼 표시 (카톡 시간 위치 느낌) */}
//                 {!isUser && candidate && (
//                   <button
//                     type="button"
//                     onClick={() => handleApplySchedule(candidate)}
//                     disabled={applying && applyingIndex === i}
//                     className="rounded-[8px] bg-[#008CFF] text-white text-[10px] px-2 py-1 whitespace-nowrap disabled:bg-gray-300"
//                   >
//                     {applying && applyingIndex === i
//                       ? "확정 중..."
//                       : "일정 확정"}
//                   </button>
//                 )}
//               </div>
//             </div>
//           );
//         })}
//       </div>

//       <form onSubmit={handleSend} className="sticky bottom-0 p-3 bg-white">
//         <div className="relative w-full">
//           <input
//             type="text"
//             value={input}
//             onChange={(e) => setInput(e.target.value)}
//             placeholder={
//               initializing ? "AI가 준비 중이에요..." : "메시지를 입력하세요..."
//             }
//             disabled={initializing || sending}
//             className="w-full rounded-[10px] border px-4 py-3 pr-12 text-sm outline-none focus:ring-2 focus:ring-[#008CFF] bg-white disabled:bg-gray-100"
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

//       <AlertModal
//         open={alertOpen}
//         description={alertMessage}
//         onClose={() => setAlertOpen(false)}
//       />
//     </div>
//   );
// }

"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import type { Place } from "@/app/trips/_types/place";
import AlertModal from "@/components/common/AlertModal"; // 경로 다르면 여기만 바꿔줘

type Message = {
  role: "user" | "ai" | "system";
  text: string;
  kind?: "schedule-confirm";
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

type PendingSchedule = {
  items: AIScheduleItem[];
  aiMessageId: number | null;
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

  // ✅ 마지막으로 파싱된 일정 (지도 마커용)
  const [lastScheduleItems, setLastScheduleItems] = useState<
    AIScheduleItem[] | null
  >(null);

  // ✅ “방금 일정” 확정 후보 (system 안내줄에 연결)
  const [pendingSchedule, setPendingSchedule] =
    useState<PendingSchedule | null>(null);
  const [applying, setApplying] = useState(false);

  const [pendingScheduleIndex, setPendingScheduleIndex] =
  useState<number | null>(null);

  const [alertOpen, setAlertOpen] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");

  const scrollRef = useRef<HTMLDivElement>(null);

  // 한 스트림에서 일정 한 번만 파싱하기 위한 ref
  const scheduleParsedRef = useRef(false);
  const eventSourceRef = useRef<EventSource | null>(null);
  const aiIndexRef = useRef<number | null>(null);
  const fullTextRef = useRef("");

  // DONE 시점에 사용할 “이번 스트림에서의 일정”
  const latestScheduleItemsRef = useRef<AIScheduleItem[] | null>(null);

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

      // 3️⃣ fallback: {...}, {...}, {...} 나열된 형태
      const objectMatches = target.match(/\{[\s\S]*?\}/g);
      if (!objectMatches || objectMatches.length === 0) return null;

      const items: AIScheduleItem[] = [];
      for (const m of objectMatches) {
        try {
          const obj = JSON.parse(m) as AIScheduleItem;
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
    setPendingSchedule(null);
    setPendingScheduleIndex(null);
    latestScheduleItemsRef.current = null;
    scheduleParsedRef.current = false;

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
          body: JSON.stringify({ selectedWishlistIds: wishlistIds }),
        });

        if (!res.ok) {
          const text = await res.text();
          console.error("[AI CONVERSATION INIT ERROR]", res.status, text);
          setMessages([
            {
              role: "ai",
              text: "AI 대화 세션을 생성하는 데 실패했어요. 잠시 후 다시 시도해 주세요 😢",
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
            text: "AI와의 대화를 시작하는 데 실패했어요. 네트워크 상태를 확인해 주세요 😢",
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

  // ✅ "이 일정으로 확정하기" (system 안내줄용)
  async function handleApplySchedule() {
    if (!conversationId || !pendingSchedule || !travelDate) return;

    setApplying(true);
    try {
      const aiMessageId =
        pendingSchedule.aiMessageId ?? (await fetchLastAiMessageId());

      if (!aiMessageId) {
        alert("일정을 포함한 AI 메시지를 찾지 못했어요 😢");
        return;
      }

      const wishlistIds = pendingSchedule.items
        .map((i) => i.wishlistId)
        .filter((id): id is number => typeof id === "number");

      const body: any = {
        travelDate,
        aiMessageId,
      };

      if (wishlistIds.length > 0) {
        body.wishListIds = wishlistIds; // 🔥 백엔드 스펙 확인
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

      setAlertMessage("오늘 일정이 확정되었어요! 🎉");
      setAlertOpen(true);
      setPendingSchedule(null); // 확정 완료 후 안내 줄 비우기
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

    // 새 요청 시작 → 이전 일정/확정 후보 초기화
    scheduleParsedRef.current = false;
    latestScheduleItemsRef.current = null;
    setPendingSchedule(null);
    setPendingScheduleIndex(null);
    setLastScheduleItems(null);
    fullTextRef.current = "";

    // 이전 스트림 닫기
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
          // 3) 남은 게 쉼표/공백만이면 버리기
          if (/^[\s,]+$/.test(safeChunk)) {
            safeChunk = "";
          }

          if (safeChunk) {
            aiText += safeChunk;

            // 채팅창에 실시간으로 글자 붙이기 (JSON 제거된 상태)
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

          // 일정 JSON 파싱 (한 번만)
          if (!scheduleParsedRef.current && onScheduleFromAI) {
            const items = extractScheduleItems(fullTextRef.current);
            if (items && items.length > 0) {
              scheduleParsedRef.current = true;
              onScheduleFromAI(items);
              latestScheduleItemsRef.current = items;
              setLastScheduleItems(items);
            }
          }
        } catch (e) {
          console.warn("[CHAT event parse error]", e);
        }
      });

      // 🔚 백엔드가 보내는 event: DONE 처리
      es.addEventListener("DONE", async () => {
        es.close();
        eventSourceRef.current = null;
        setSending(false);

        // 마지막 AI 메시지 문장 끝에 달린 찌꺼기 정리
        setMessages((prev): Message[] => {
          if (!prev.length) return prev;
          const copy = [...prev];
          const idx =
            aiIndexRef.current != null ? aiIndexRef.current : copy.length - 1;
          const msg = copy[idx];
          if (msg && msg.role === "ai") {
            copy[idx] = {
              ...msg,
              text: msg.text.replace(/[,.\s]+$/, "").trimEnd(),
            };
          }
          return copy;
        });

        // ✅ 이번 스트림에서 일정이 파싱되었다면 → system 안내줄 생성
      //   const items = latestScheduleItemsRef.current;
      //   if (items && items.length > 0) {
      //     try {
      //       const aiMessageId = await fetchLastAiMessageId();
      //       setPendingSchedule({
      //         items,
      //         aiMessageId,
      //       });
      //     } catch (err) {
      //       console.warn("[DONE] fetchLastAiMessageId error", err);
      //       setPendingSchedule({
      //         items,
      //         aiMessageId: null,
      //       });
      //     } finally {
      //       latestScheduleItemsRef.current = null;
      //     }

      //     setMessages((prev) => [
      //       ...prev,
      //       {
      //         role: "system",
      //         kind: "schedule-confirm",
      //         text: "방금 생성된 일정을 오늘 일정으로 확정할까요?",
      //       },
      //     ]);
      //   }
      // });

      // ✅ 이번 스트림에서 일정이 파싱되었다면 → system 안내줄 생성
const items = latestScheduleItemsRef.current;
if (items && items.length > 0) {
  let aiMessageId: number | null = null;

  try {
    aiMessageId = await fetchLastAiMessageId();
  } catch (err) {
    console.warn("[DONE] fetchLastAiMessageId error", err);
  } finally {
    latestScheduleItemsRef.current = null;
  }

  // 확정 후보 저장
  setPendingSchedule({
    items,
    aiMessageId,
  });

  // system 메시지 추가 + 그 메시지의 index 기억
  setMessages((prev) => {
    const index = prev.length; // 새로 추가될 system 메시지 인덱스
    setPendingScheduleIndex(index);

    return [
      ...prev,
      {
        role: "system",
        kind: "schedule-confirm",
        text: "방금 생성된 일정을 오늘 일정으로 확정할까요?",
      },
    ];
  });
}
      });

      es.onerror = (err) => {
        console.error("[AI STREAM ERROR]", err);
        es.close();
        eventSourceRef.current = null;
        setSending(false);

        if (!aiText) {
          setMessages((prev) => [
            ...prev,
            {
              role: "ai",
              text: "AI 응답 스트리밍 중 오류가 발생했어요. 잠시 후 다시 시도해 주세요 😢",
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
          text: "네트워크 오류로 AI 응답을 가져오지 못했어요. 잠시 후 다시 시도해 주세요 😢",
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
            오른쪽 위시리스트에서 장소를 선택한 뒤 <br />
            &quot;AI 플래너에게 도움받기&quot;를 눌러보세요.
          </p>
        )}

        {messages.map((msg, i) => {
          // 🟡 시스템 메시지 (카톡 “00님이 들어왔습니다” 스타일)
          // if (msg.role === "system") {
          //   const isScheduleConfirm = msg.kind === "schedule-confirm";
          //   return (
          //     <div key={i} className="flex justify-center">
          //       <div className="flex flex-col items-center gap-2">
          //         <span className="text-[11px] text-gray-500">
          //           {msg.text}
          //         </span>
          //         {isScheduleConfirm && pendingSchedule && (
          //           <button
          //             type="button"
          //             onClick={handleApplySchedule}
          //             disabled={applying}
          //             className="rounded-[999px] bg-[#008CFF] text-white text-[11px] px-3 py-1 disabled:bg-gray-300"
          //           >
          //             {applying ? "일정 확정 중..." : "이 일정으로 확정하기"}
          //           </button>
          //         )}
          //       </div>
          //     </div>
          //   );
          // }
          // 🟡 시스템 메시지 (카톡 “00님이 들어왔습니다” 스타일)
if (msg.role === "system") {
  const isScheduleConfirm = msg.kind === "schedule-confirm";

  // 🔥 이 줄이 핵심: 현재 메시지(i)가 활성 확정 대상인지 체크
  const isActiveConfirm =
    isScheduleConfirm &&
    pendingSchedule &&
    pendingScheduleIndex === i;

  return (
    <div key={i} className="flex justify-center">
      <div className="flex flex-col items-center gap-2">
        <span className="text-[11px] text-gray-500">
          {msg.text}
        </span>
        {isActiveConfirm && (
          <button
            type="button"
            onClick={handleApplySchedule}
            disabled={applying}
            className="rounded-[999px] bg-[#008CFF] text-white text-[11px] px-3 py-1 disabled:bg-gray-300"
          >
            {applying ? "일정 확정 중..." : "이 일정으로 확정하기"}
          </button>
        )}
      </div>
    </div>
  );
}


          // 🟦 일반 유저/AI 말풍선
          const isUser = msg.role === "user";

          return (
            <div
              key={i}
              className={`flex ${isUser ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`rounded-[10px] px-3 py-2 text-sm max-w-[75%] ${
                  isUser
                    ? "bg-[#008CFF] text-white"
                    : "bg-gray-100 text-gray-800 whitespace-pre-line"
                }`}
              >
                {msg.text}
              </div>
            </div>
          );
        })}
      </div>

      <form onSubmit={handleSend} className="sticky bottom-0 p-3 bg-white">
        <div className="relative w-full">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              initializing ? "AI가 준비 중이에요..." : "메시지를 입력하세요..."
            }
            disabled={initializing || sending}
            className="w-full rounded-[10px] border px-4 py-3 pr-12 text-sm outline-none focus:ring-2 focus:ring-[#008CFF] bg-white disabled:bg-gray-100"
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

      <AlertModal
        open={alertOpen}
        description={alertMessage}
        onClose={() => setAlertOpen(false)}
      />
    </div>
  );
}
