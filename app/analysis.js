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

// ── 시장 요약(폭/평균/리더) ──────────────────────────
function summarize(symbols, quotes) {
  const arr = symbols.map((s) => quotes[s]).filter((q) => q && q.ok);
  const up = arr.filter((q) => q.change > 0).length;
  const down = arr.filter((q) => q.change < 0).length;
  const flat = arr.length - up - down;
  const avg =
    arr.length > 0
      ? arr.reduce((a, q) => a + (q.changePct || 0), 0) / arr.length
      : null;
  return { n: arr.length, up, down, flat, avg };
}

export function buildMarketInsights(quotes, groups) {
  const { usIndices, krIndices, usStocks, krStocks, fx } = groups;

  const usIdx = summarize(usIndices.map((c) => c.symbol), quotes);
  const krIdx = summarize(krIndices.map((c) => c.symbol), quotes);
  const usEq = summarize(usStocks.map((c) => c.symbol), quotes);
  const krEq = summarize(krStocks.map((c) => c.symbol), quotes);

  // 전 종목 등락률 리더/래거드
  const eq = [...usStocks, ...krStocks]
    .map((c) => ({ cfg: c, q: quotes[c.symbol] }))
    .filter((x) => x.q && x.q.ok && x.q.changePct != null);
  eq.sort((a, b) => b.q.changePct - a.q.changePct);
  const top = eq[0];
  const bottom = eq[eq.length - 1];

  const fxQ = quotes[fx[0].symbol];

  const insights = [];

  // 1) 미국 지수 기조
  if (usIdx.n > 0) {
    insights.push({
      tone: usIdx.avg > 0 ? "up" : usIdx.avg < 0 ? "down" : "flat",
      title: "미국 지수 기조",
      body: `3대 지수 평균 ${signFmt(usIdx.avg)}% · 상승 ${usIdx.up} / 하락 ${usIdx.down}`,
    });
  }

  // 2) 한국 지수 기조
  if (krIdx.n > 0) {
    insights.push({
      tone: krIdx.avg > 0 ? "up" : krIdx.avg < 0 ? "down" : "flat",
      title: "한국 지수 기조",
      body: `코스피·코스닥 평균 ${signFmt(krIdx.avg)}%`,
    });
  }

  // 3) 종목 시장 폭(breadth)
  const eqUp = usEq.up + krEq.up;
  const eqDown = usEq.down + krEq.down;
  const eqN = usEq.n + krEq.n;
  if (eqN > 0) {
    const ratio = eqN ? Math.round((eqUp / eqN) * 100) : 0;
    insights.push({
      tone: eqUp > eqDown ? "up" : eqUp < eqDown ? "down" : "flat",
      title: "종목 시장 폭",
      body: `대표 종목 ${eqN}개 중 상승 ${eqUp} · 하락 ${eqDown} (상승 비중 ${ratio}%)`,
    });
  }

  // 4) 미국 vs 한국 상대 강도
  if (usEq.n > 0 && krEq.n > 0) {
    const diff = usEq.avg - krEq.avg;
    insights.push({
      tone: "flat",
      title: "미국 vs 한국 (종목 평균)",
      body: `미국 ${signFmt(usEq.avg)}% · 한국 ${signFmt(krEq.avg)}% → ${
        diff >= 0 ? "미국" : "한국"
      } 우위 (${signFmt(Math.abs(diff))}%p)`,
    });
  }

  // 5) 리더 / 래거드
  if (top && bottom && top.cfg.symbol !== bottom.cfg.symbol) {
    insights.push({
      tone: "up",
      title: "최고 상승",
      body: `${top.cfg.label} ${signFmt(top.q.changePct)}%`,
    });
    insights.push({
      tone: "down",
      title: "최고 하락",
      body: `${bottom.cfg.label} ${signFmt(bottom.q.changePct)}%`,
    });
  }

  // 6) 환율
  if (fxQ && fxQ.ok) {
    insights.push({
      tone: fxQ.change > 0 ? "down" : fxQ.change < 0 ? "up" : "flat",
      title: "원/달러 환율",
      body: `${fmt(fxQ.price)}원 (${signFmt(fxQ.changePct)}%) · ${
        fxQ.change > 0 ? "원화 약세(달러 강세)" : fxQ.change < 0 ? "원화 강세(달러 약세)" : "보합"
      }`,
    });
  }

  // 7) 종합 리스크 읽기 (지수 평균 + 종목 폭 기반, 휴리스틱)
  const idxAvg =
    [usIdx.avg, krIdx.avg].filter((v) => v != null).reduce((a, b) => a + b, 0) /
    Math.max(1, [usIdx.avg, krIdx.avg].filter((v) => v != null).length);
  const breadthPos = eqN ? eqUp / eqN : 0.5;
  let risk = "중립";
  let riskTone = "flat";
  if (idxAvg > 0.1 && breadthPos > 0.55) {
    risk = "위험 선호 (리스크 온)";
    riskTone = "up";
  } else if (idxAvg < -0.1 && breadthPos < 0.45) {
    risk = "위험 회피 (리스크 오프)";
    riskTone = "down";
  }

  return { insights, risk, riskTone };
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

// ── 컴포넌트 ───────────────────────────────────────
export function MarketInsights({ quotes, groups }) {
  const ready = Object.values(quotes).some((q) => q && q.ok);
  if (!ready) {
    return (
      <div className="insights">
        <div className="insights-head">
          <span className="ins-title">마켓 인사이트</span>
        </div>
        <div className="skeleton" style={{ padding: "8px 2px" }}>
          데이터 수집 중…
        </div>
      </div>
    );
  }

  const { insights, risk, riskTone } = buildMarketInsights(quotes, groups);

  return (
    <div className="insights">
      <div className="insights-head">
        <span className="ins-title">마켓 인사이트</span>
        <span className={`risk-badge ${riskTone}`}>종합: {risk}</span>
      </div>
      <div className="ins-grid">
        {insights.map((it, i) => (
          <div key={i} className={`ins-card ${it.tone}`}>
            <div className="ins-card-title">{it.title}</div>
            <div className="ins-card-body">{it.body}</div>
          </div>
        ))}
      </div>
      <div className="ins-note">
        ※ 실제 시세로 계산한 요약 지표입니다. 미래 가격 예측이나 투자 권유가 아닙니다.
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

function timeAgo(ts) {
  if (!ts) return "";
  const s = (Date.now() - ts) / 1000;
  if (s < 60) return "방금";
  if (s < 3600) return `${Math.round(s / 60)}분 전`;
  if (s < 86400) return `${Math.round(s / 3600)}시간 전`;
  return `${Math.round(s / 86400)}일 전`;
}

// 실데이터(시세 지표 + 실제 헤드라인)에서 결정적으로 도출하는 2줄 근거 분석 / 2줄 전략.
// 미래를 지어내지 않으며, 전략은 규칙 기반 "참고 시나리오"로 표기한다.
function moverBrief(q, n) {
  const dir = q.change > 0 ? "상승" : "하락";
  const pos52 =
    q.week52High != null && q.week52Low != null && q.week52High > q.week52Low
      ? ((q.price - q.week52Low) / (q.week52High - q.week52Low)) * 100
      : null;
  const dayRange =
    q.dayHigh != null && q.dayLow != null && q.dayLow > 0
      ? ((q.dayHigh - q.dayLow) / q.dayLow) * 100
      : null;

  // ── 근거 분석 2줄 ──
  const facts =
    `오늘 ${signFmt(q.changePct)}% ${dir}` +
    (dayRange != null ? `, 일중 변동폭 ${fmt(dayRange, 1)}%` : "") +
    (pos52 != null ? `, 52주 범위 ${Math.round(pos52)}% 지점` : "") +
    ".";

  let ground;
  const items = n && n.items ? n.items : [];
  if (!n || n.loading) {
    ground = "관련 보도 확인 중…";
  } else if (items.length > 0) {
    ground =
      `관련 보도: “${items[0].title}”` +
      (items[0].source ? ` (${items[0].source})` : "") +
      (items.length > 1 ? ` 외 ${items.length - 1}건` : "") +
      ".";
  } else {
    ground = "관련 보도를 찾지 못해 시세 데이터 기준으로만 해석했습니다.";
  }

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

  return { facts, ground, buffettL1, buffettL2, disclaimer };
}

export function MoversNews({ movers, news, threshold }) {
  return (
    <div className="movers">
      <div className="insights-head">
        <span className="ins-title">급등·급락 근거 (±{threshold}% 이상)</span>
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
            const brief = moverBrief(q, n);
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
                  <span className="brief-label analysis">근거 분석</span>
                  <p>{brief.facts}</p>
                  <p>{brief.ground}</p>
                </div>

                <div className="brief-block">
                  <span className="brief-label strategy">워런 버핏식 전략</span>
                  <p>{brief.buffettL1}</p>
                  <p>{brief.buffettL2}</p>
                  <p className="muted-line">{brief.disclaimer}</p>
                </div>

                {!n || n.loading ? (
                  <div className="news-loading">관련 뉴스 불러오는 중…</div>
                ) : n.error || !n.items || n.items.length === 0 ? (
                  <div className="news-loading">관련 뉴스를 찾지 못했습니다.</div>
                ) : (
                  <ul className="news-list">
                    {n.items.map((it, i) => (
                      <li key={i}>
                        <a href={it.link} target="_blank" rel="noopener noreferrer">
                          {it.title}
                        </a>
                        <span className="news-meta">
                          {it.source || ""}
                          {it.pubDate ? ` · ${timeAgo(it.pubDate)}` : ""}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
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
