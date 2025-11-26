export type MarkerInfo = {
  name: string;
  category?: string;
  address?: string;
  status?: string; // "영업 중" 등
  hours?: string;  // "09:00 ~ 18:00" 등
  thumbnailUrl?: string; // 🔥 썸네일 URL
};

function getStatusColor(status?: string): string {
  if (!status) return "#6b7280";
  const s = status.toLowerCase();
  if (s.includes("영업") || s.includes("open")) return "#16a34a"; // green
  if (s.includes("마감") || s.includes("closed")) return "#ef4444"; // red
  return "#6b7280"; // gray
}

export function buildInfoWindowHtml(info: MarkerInfo): string {
  const statusColor = getStatusColor(info.status);

  return `
    <div style="
      position: relative;
      transform: translateY(-6px);
      font-family: -apple-system, BlinkMacSystemFont, system-ui, sans-serif;
    ">
      <!-- 카드 본체 -->
      <div style="
        min-width: 230px;
        max-width: 320px;
        padding: 14px 16px 10px;
        box-sizing: border-box;
        background: #ffffff;
        border-radius: 14px;
        border: 1px solid #e5e7eb;
        box-shadow: 0 10px 25px rgba(15, 23, 42, 0.18);
      ">

        <div style="
          display: flex;
          align-items: flex-start;
          gap: 10px;
        ">
          ${
            info.thumbnailUrl
              ? `
              <!-- 썸네일 -->
              <div style="
                flex-shrink: 0;
                width: 64px;
                height: 64px;
                border-radius: 10px;
                overflow: hidden;
                background: #e5e7eb;
              ">
                <img
                  src="${info.thumbnailUrl}"
                  alt="${info.name}"
                  style="width: 100%; height: 100%; object-fit: cover;"
                />
              </div>
            `
              : ""
          }

          <!-- 텍스트 영역 -->
          <div style="min-width: 0; flex: 1;">
            <!-- 제목 + 카테고리 + 상태 뱃지 -->
            <div style="
              display: flex;
              align-items: flex-start;
              justify-content: space-between;
              gap: 8px;
              margin-bottom: 6px;
            ">
              <!-- 이름 + 카테고리 (작은 회색 글씨) -->
              <div style="
                display: flex;
                align-items: baseline;
                gap: 6px;
                min-width: 0;
              ">
                <span style="
                  font-size: 15px;
                  font-weight: 700;
                  color: #111827;
                  line-height: 1.3;
                  white-space: nowrap;
                ">
                  ${info.name}
                </span>

                ${
                  info.category
                    ? `<span style="
                         font-size: 12px;
                         font-weight: 400;
                         color: #9ca3af;
                         white-space: nowrap;
                       ">
                         ${info.category}
                       </span>`
                    : ""
                }
              </div>

              <!-- 상태 뱃지 (안 쓰면 안 나옴) -->
              ${
                info.status
                  ? `<span style="
                        flex-shrink: 0;
                        padding: 2px 6px;
                        border-radius: 999px;
                        font-size: 11px;
                        font-weight: 600;
                        color: #ffffff;
                        background-color: ${statusColor};
                        white-space: nowrap;
                      ">
                        ${info.status}
                      </span>`
                  : ""
              }
            </div>

            <!-- 주소 -->
            ${
              info.address
                ? `<div style="
                     font-size: 13px;
                     color: #4b5563;
                     margin-bottom: ${info.hours ? "6px" : "0"};
                     line-height: 1.4;
                     word-break: keep-all;
                   ">
                     ${info.address}
                   </div>`
                : ""
            }

            <!-- 영업시간 (지금은 비어있으면 안 나옴) -->
            ${
              info.hours
                ? `<div style="
                     display: flex;
                     align-items: flex-start;
                     gap: 6px;
                   ">
                     <span style="
                       font-size: 13px;
                       line-height: 1.4;
                       color: ${statusColor};
                     ">
                       ⏰
                     </span>
                     <p style="
                       margin: 0;
                       font-size: 13px;
                       color: #374151;
                       line-height: 1.4;
                       white-space: pre-line;
                     ">
                       ${info.hours}
                     </p>
                   </div>`
                : ""
            }
          </div>
        </div>
      </div>

      <!-- 말풍선 꼬리 -->
      <div style="
        position: absolute;
        left: 50%;
        bottom: -6px;
        width: 12px;
        height: 12px;
        background: #ffffff;
        border-left: 1px solid #e5e7eb;
        border-bottom: 1px solid #e5e7eb;
        transform: translateX(-50%) rotate(45deg);
        box-shadow: 0 4px 8px rgba(15, 23, 42, 0.18);
      "></div>
    </div>
  `;
}
