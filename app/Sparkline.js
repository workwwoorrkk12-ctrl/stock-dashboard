"use client";

// 외부 차트 라이브러리 없이 SVG로 직접 그리는 가격 추이 라인 차트.
export default function Sparkline({ points, prevClose, digits = 2 }) {
  const W = 1000;
  const H = 280;
  const padX = 8;
  const padY = 18;

  if (!points || points.length < 2) {
    return (
      <div style={{ color: "var(--muted)", padding: "40px 0", textAlign: "center" }}>
        추이 데이터 없음
      </div>
    );
  }

  const values = points.map((p) => p.c);
  let min = Math.min(...values);
  let max = Math.max(...values);
  if (prevClose != null) {
    min = Math.min(min, prevClose);
    max = Math.max(max, prevClose);
  }
  if (min === max) {
    min -= 1;
    max += 1;
  }

  const x = (i) => padX + (i / (points.length - 1)) * (W - padX * 2);
  const y = (v) =>
    padY + (1 - (v - min) / (max - min)) * (H - padY * 2);

  const line = points
    .map((p, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(p.c).toFixed(1)}`)
    .join(" ");

  const area =
    `M${x(0).toFixed(1)},${y(points[0].c).toFixed(1)} ` +
    points.map((p, i) => `L${x(i).toFixed(1)},${y(p.c).toFixed(1)}`).join(" ") +
    ` L${x(points.length - 1).toFixed(1)},${H - padY} L${padX},${H - padY} Z`;

  const last = values[values.length - 1];
  const base = prevClose != null ? prevClose : values[0];
  const up = last >= base;
  const color = up ? "var(--green)" : "var(--red)";
  const gradId = up ? "gUp" : "gDown";

  const fmt = (v) =>
    v.toLocaleString("ko-KR", {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    });

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
      style={{ width: "100%", height: 280, display: "block" }}
    >
      <defs>
        <linearGradient id="gUp" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(22,163,74,0.22)" />
          <stop offset="100%" stopColor="rgba(22,163,74,0)" />
        </linearGradient>
        <linearGradient id="gDown" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(220,38,38,0.2)" />
          <stop offset="100%" stopColor="rgba(220,38,38,0)" />
        </linearGradient>
      </defs>

      {/* 전일 종가 기준선 */}
      {prevClose != null && (
        <g>
          <line
            x1={padX}
            x2={W - padX}
            y1={y(prevClose)}
            y2={y(prevClose)}
            stroke="var(--muted)"
            strokeWidth="1"
            strokeDasharray="4 4"
            opacity="0.5"
          />
          <text x={W - padX} y={y(prevClose) - 4} textAnchor="end" fontSize="11" fill="var(--muted)">
            전일 {fmt(prevClose)}
          </text>
        </g>
      )}

      <path d={area} fill={`url(#${gradId})`} />
      <path d={line} fill="none" stroke={color} strokeWidth="2" vectorEffect="non-scaling-stroke" />

      <text x={padX} y={14} fontSize="11" fill="var(--muted)">
        고가 {fmt(max)}
      </text>
      <text x={padX} y={H - 4} fontSize="11" fill="var(--muted)">
        저가 {fmt(min)}
      </text>
    </svg>
  );
}
