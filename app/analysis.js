"use client";

// 모든 인사이트/신호는 실제 시세·추이 데이터로만 계산한다.
// 미래 가격을 지어내지 않으며, 결과는 "참고용 기계적 신호"로만 표기한다.

function fmt(v, digits = 2) {
  if (v == null || Number.isNaN(v)) return "—";
  return v.toLocaleString("ko-KR", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

function signFmt(v, digits = 2) {
  if (v == null || Number.isNaN(v)) return "—";
  return `${v >= 0 ? "+" : "-"}${fmt(Math.abs(v), digits)}`;
}

// ── 종목 기술 신호(실데이터 기반) ───────────────────────
export function buildTechnical(points, q, rangeLabel, digits = 2) {
  if (!points || points.length < 3) return null;

  const closes = points.map((p) => p.c);
  const last = closes[closes.length - 1];
  const first = closes[0];
  const sma = closes.reduce((a, b) => a + b, 0) / closes.length;
  const windowChangePct = first ? ((last - first) / first) * 100 : null;
  const aboveSma = last >= sma;
  const hi = Math.max(...closes);
  const lo = Math.min(...closes);
  const rangePct = lo ? ((hi - lo) / lo) * 100 : null;

  // 52주 위치
  let pos52 = null;
  if (q && q.week52High != null && q.week52Low != null && q.week52High > q.week52Low) {
    pos52 = ((q.price - q.week52Low) / (q.week52High - q.week52Low)) * 100;
  }

  // 점수 합산(투명하게 요인 표시)
  const factors = [];
  let score = 0;

  if (windowChangePct != null) {
    if (windowChangePct > 0.2) {
      score += 1;
      factors.push({ tone: "up", text: `${rangeLabel} 추이 ${signFmt(windowChangePct)}% (상승)` });
    } else if (windowChangePct < -0.2) {
      score -= 1;
      factors.push({ tone: "down", text: `${rangeLabel} 추이 ${signFmt(windowChangePct)}% (하락)` });
    } else {
      factors.push({ tone: "flat", text: `${rangeLabel} 추이 ${signFmt(windowChangePct)}% (횡보)` });
    }
  }

  if (aboveSma) {
    score += 1;
    factors.push({ tone: "up", text: `현재가가 ${rangeLabel} 평균선 위 (${fmt(sma, digits)})` });
  } else {
    score -= 1;
    factors.push({ tone: "down", text: `현재가가 ${rangeLabel} 평균선 아래 (${fmt(sma, digits)})` });
  }

  if (pos52 != null) {
    if (pos52 >= 60) {
      score += 1;
      factors.push({ tone: "up", text: `52주 범위 상위권 (${Math.round(pos52)}% 지점)` });
    } else if (pos52 <= 40) {
      score -= 1;
      factors.push({ tone: "down", text: `52주 범위 하위권 (${Math.round(pos52)}% 지점)` });
    } else {
      factors.push({ tone: "flat", text: `52주 범위 중간권 (${Math.round(pos52)}% 지점)` });
    }
  }

  if (rangePct != null) {
    factors.push({
      tone: "flat",
      text: `${rangeLabel} 변동폭 ${fmt(rangePct, 1)}% (고가 ${fmt(hi, digits)} / 저가 ${fmt(lo, digits)})`,
    });
  }

  let signal = "중립";
  let tone = "flat";
  if (score >= 2) {
    signal = "강세 우위";
    tone = "up";
  } else if (score <= -2) {
    signal = "약세 우위";
    tone = "down";
  }

  return { signal, tone, score, factors };
}

// ── 상단 요약 티커 바 ──────────────────────────────
export function TickerBar({ quotes, items, onSelect }) {
  const renderItems = (prefix) =>
    items.map((cfg) => {
      const q = quotes[cfg.symbol];
      const d = !q || !q.ok ? "flat" : q.change > 0 ? "up" : q.change < 0 ? "down" : "flat";
      return (
        <button
          key={prefix + cfg.symbol}
          className="ticker-item"
          onClick={() => onSelect(cfg.symbol)}
          title={`${cfg.label} 차트 보기`}
        >
          <span className="ti-name">{cfg.label}</span>
          {q && q.ok ? (
            <>
              <span className={`ti-price ${d}`}>{fmt(q.price, cfg.digits ?? 2)}</span>
              <span className={`ti-chg ${d}`}>
                {q.change > 0 ? "▲" : q.change < 0 ? "▼" : "■"} {signFmt(q.changePct)}%
              </span>
            </>
          ) : (
            <span className="ti-chg flat">데이터 없음</span>
          )}
        </button>
      );
    });

  return (
    <div className="ticker-bar" aria-label="주요 지수·환율 요약">
      <div className="ticker-track">
        {renderItems("a-")}
        {renderItems("b-")}
      </div>
    </div>
  );
}

// ── ±N% 급등락 종목 + 뉴스 근거 ──────────────────────
export function getMovers(quotes, configs, threshold) {
  return configs
    .map((cfg) => ({ cfg, q: quotes[cfg.symbol] }))
    .filter(
      (x) =>
        x.q && x.q.ok && x.q.changePct != null && Math.abs(x.q.changePct) >= threshold
    )
    .sort((a, b) => Math.abs(b.q.changePct) - Math.abs(a.q.changePct));
}

export function newsQuery(cfg) {
  if (cfg.symbol === "KRW=X") return "원달러 환율";
  if (cfg.symbol.startsWith("^")) return `${cfg.label} 지수`;
  return `${cfg.label} 주가`;
}

// 실데이터(시세 지표)에서 결정적으로 도출하는 한 줄 근거 요약 + 버핏식 전략.
// 미래를 지어내지 않으며, 전략은 규칙 기반 "참고 시나리오"로 표기한다.
function moverBrief(q) {
  const dir = q.change > 0 ? "상승" : "하락";
  const pos52 =
    q.week52High != null && q.week52Low != null && q.week52High > q.week52Low
      ? ((q.price - q.week52Low) / (q.week52High - q.week52Low)) * 100
      : null;
  const dayRange =
    q.dayHigh != null && q.dayLow != null && q.dayLow > 0
      ? ((q.dayHigh - q.dayLow) / q.dayLow) * 100
      : null;

  // ── 근거 분석: 한 줄 요약 ──
  const facts =
    `오늘 ${signFmt(q.changePct)}% ${dir}` +
    (dayRange != null ? `, 일중 변동폭 ${fmt(dayRange, 1)}%` : "") +
    (pos52 != null ? `, 52주 범위 ${Math.round(pos52)}% 지점` : "") +
    ".";

  // ── 워런 버핏식 전략 2줄 (그의 공개 원칙을 실데이터 상황에 적용) ──
  // 원칙: 안전마진 · 내재가치 · 경제적 해자 · 장기보유 · "남들이 공포에 떨 때 욕심내라"
  const down = q.changePct <= 0;
  const low = pos52 != null && pos52 <= 35;
  const high = pos52 != null && pos52 >= 70;
  let buffettL1, buffettL2;

  if (down && low) {
    buffettL1 =
      "버핏 원칙 ‘남들이 공포에 떨 때 욕심내라’ — 우량 기업이 52주 하단까지 과도하게 밀렸다면 안전마진이 커지는 구간일 수 있습니다.";
    buffettL2 =
      "단, 주가가 아니라 ‘내재가치와 경제적 해자(이익창출력·경쟁우위)’가 훼손됐는지 먼저 확인하고, 수년 단위 장기 관점으로 분할 접근하세요.";
  } else if (down) {
    buffettL1 =
      "버핏식으로 단기 급락 자체는 매도 이유가 아닙니다 — 기준은 가격이 아니라 ‘내재가치 대비 저평가’ 여부입니다.";
    buffettL2 =
      "패닉 매도는 피하고, 가격이 내재가치 아래로 충분한 안전마진을 줄 때까지 기다리는 인내가 핵심입니다 (장기 보유 관점).";
  } else if (high) {
    buffettL1 =
      "버핏 원칙 ‘남들이 욕심낼 때 두려워하라’ — 52주 상단권 급등·과열 구간에서는 추격 매수보다 신중함이 필요합니다.";
    buffettL2 =
      "내재가치 대비 안전마진이 사라진 가격이라면, 가격이 가치 아래로 돌아올 때까지 기다리는 편이 버핏식 선택입니다.";
  } else {
    buffettL1 =
      "버핏식 관점에선 반등 자체보다 ‘이 기업을 10년 보유할 만한 해자가 있는가’가 더 중요합니다.";
    buffettL2 =
      "단기 모멘텀에 휩쓸리기보다 내재가치와 안전마진을 기준으로, 적정가 이하에서만 접근하세요.";
  }

  const disclaimer =
    "워런 버핏의 공개된 투자 원칙(안전마진·내재가치·장기보유)을 실데이터 상황에 적용한 해석입니다. 버핏 본인의 개별 종목 의견이 아니며, 투자 권유가 아닙니다.";

  return { facts, buffettL1, buffettL2, disclaimer };
}

export function MoversNews({ movers, news, threshold }) {
  return (
    <div className="movers">
      <div className="insights-head">
        <span className="ins-title">워렌버핏의 팁!</span>
        <span className="risk-badge flat">{movers.length}개 종목</span>
      </div>

      {movers.length === 0 ? (
        <div className="ins-note" style={{ marginTop: 0 }}>
          현재 ±{threshold}% 이상 움직인 종목이 없습니다. 기준을 넘으면 관련 뉴스 근거가
          자동으로 표시됩니다.
        </div>
      ) : (
        <div className="mover-grid">
          {movers.map(({ cfg, q }) => {
            const dir = q.change > 0 ? "up" : q.change < 0 ? "down" : "flat";
            const n = news[cfg.symbol];
            const brief = moverBrief(q);
            const items = n && n.items ? n.items : [];
            return (
              <div key={cfg.symbol} className={`mover-card ${dir}`}>
                <div className="mover-head">
                  <span className="name">{cfg.label}</span>
                  <span className={`pill ${dir}`}>
                    {q.change >= 0 ? "▲ +" : "▼ "}
                    {q.changePct.toLocaleString("ko-KR", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                    %
                  </span>
                </div>

                <div className="brief-block">
                  <div className="brief-row">
                    <span className="brief-label analysis">근거 분석</span>
                    <div className="news-tags">
                      {!n || n.loading ? (
                        <span className="news-tag muted">확인 중…</span>
                      ) : items.length === 0 ? (
                        <span className="news-tag muted">뉴스 없음</span>
                      ) : (
                        items.map((it, i) => (
                          <a
                            key={i}
                            className="news-tag"
                            href={it.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            title={it.title}
                          >
                            📰 {it.source || `기사 ${i + 1}`}
                          </a>
                        ))
                      )}
                    </div>
                  </div>
                  <p>{brief.facts}</p>
                </div>

                <div className="brief-block">
                  <span className="brief-label strategy">워런 버핏식 전략</span>
                  <p>{brief.buffettL1}</p>
                  <p>{brief.buffettL2}</p>
                  <p className="muted-line">{brief.disclaimer}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
      <div className="ins-note">
        ※ Google News 실시간 검색(키 불필요) 결과 헤드라인입니다. 등락의 참고 근거이며,
        기사 내용은 각 매체 책임입니다.
      </div>
    </div>
  );
}

export function TechnicalOutlook({ points, quote, rangeLabel, digits }) {
  const t = buildTechnical(points, quote, rangeLabel, digits);
  if (!t) {
    return (
      <div className="outlook">
        <div className="outlook-head">
          <span>기술적 신호</span>
        </div>
        <div className="skeleton">신호 계산에 필요한 데이터가 부족합니다.</div>
      </div>
    );
  }

  return (
    <div className="outlook">
      <div className="outlook-head">
        <span>기술적 신호 (참고용)</span>
        <span className={`risk-badge ${t.tone}`}>{t.signal}</span>
      </div>
      <ul className="factor-list">
        {t.factors.map((f, i) => (
          <li key={i} className={f.tone}>
            <span className="dot-mark">
              {f.tone === "up" ? "▲" : f.tone === "down" ? "▼" : "·"}
            </span>
            {f.text}
          </li>
        ))}
      </ul>
      <div className="ins-note">
        ※ 위 신호는 추이·평균선·52주 위치 등 실데이터를 규칙으로 합산한 기계적 결과이며,
        미래 수익을 보장하거나 매매를 권유하지 않습니다.
      </div>
    </div>
  );
}
