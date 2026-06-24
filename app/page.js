"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Sparkline from "./Sparkline";
import {
  TickerBar,
  MarketInsights,
  TechnicalOutlook,
  MoversNews,
  getMovers,
  newsQuery,
} from "./analysis";

// ── 표시할 심볼 정의 (한국어 라벨, 통화별 소수 자리/단위) ──────────
const US_INDICES = [
  { symbol: "^GSPC", label: "S&P 500", digits: 2 },
  { symbol: "^IXIC", label: "나스닥 종합", digits: 2 },
  { symbol: "^DJI", label: "다우존스", digits: 2 },
];

const US_STOCKS = [
  { symbol: "AAPL", label: "애플", digits: 2 },
  { symbol: "MSFT", label: "마이크로소프트", digits: 2 },
  { symbol: "NVDA", label: "엔비디아", digits: 2 },
  { symbol: "GOOGL", label: "알파벳", digits: 2 },
  { symbol: "AMZN", label: "아마존", digits: 2 },
  { symbol: "META", label: "메타", digits: 2 },
  { symbol: "TSLA", label: "테슬라", digits: 2 },
  { symbol: "AVGO", label: "브로드컴", digits: 2 },
];

const KR_INDICES = [
  { symbol: "^KS11", label: "코스피", digits: 2 },
  { symbol: "^KQ11", label: "코스닥", digits: 2 },
];

const KR_STOCKS = [
  { symbol: "005930.KS", label: "삼성전자", digits: 0, unit: "원" },
  { symbol: "000660.KS", label: "SK하이닉스", digits: 0, unit: "원" },
  { symbol: "373220.KS", label: "LG에너지솔루션", digits: 0, unit: "원" },
  { symbol: "207940.KS", label: "삼성바이오로직스", digits: 0, unit: "원" },
  { symbol: "005380.KS", label: "현대차", digits: 0, unit: "원" },
  { symbol: "035420.KS", label: "네이버", digits: 0, unit: "원" },
  { symbol: "035720.KS", label: "카카오", digits: 0, unit: "원" },
  { symbol: "068270.KS", label: "셀트리온", digits: 0, unit: "원" },
];

const FX = [{ symbol: "KRW=X", label: "원/달러 환율", digits: 2, unit: "원" }];

// 상단 요약 티커에 표시할 항목(지수 + 환율)
const TICKER = [...US_INDICES, ...KR_INDICES, ...FX];

const ALL = [...US_INDICES, ...US_STOCKS, ...KR_INDICES, ...KR_STOCKS, ...FX];
const CFG = Object.fromEntries(ALL.map((x) => [x.symbol, x]));
const ALL_SYMBOLS = ALL.map((x) => x.symbol).join(",");

const REFRESH_MS = 30000;
const MOVE_THRESHOLD = 3; // ±3% 이상이면 뉴스 근거 표시

const RANGES = [
  { key: "1d", label: "1일", range: "1d", interval: "5m" },
  { key: "5d", label: "5일", range: "5d", interval: "30m" },
  { key: "1mo", label: "1개월", range: "1mo", interval: "1d" },
  { key: "6mo", label: "6개월", range: "6mo", interval: "1d" },
];

// ── 포맷 헬퍼 ──────────────────────────────────────
function fmtNum(v, digits = 2) {
  if (v == null || Number.isNaN(v)) return "—";
  return v.toLocaleString("ko-KR", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

function fmtTime(ts) {
  if (!ts) return "—";
  return new Date(ts).toLocaleTimeString("ko-KR", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function dirClass(change) {
  if (change == null) return "flat";
  if (change > 0) return "up";
  if (change < 0) return "down";
  return "flat";
}

function arrow(change) {
  if (change == null || change === 0) return "■";
  return change > 0 ? "▲" : "▼";
}

// ── 카드 ───────────────────────────────────────────
function Card({ symbol, label, digits = 2, unit, quote, active, onClick }) {
  if (!quote) {
    return (
      <div className="card" onClick={onClick}>
        <div className="row1">
          <span className="name">{label}</span>
          <span className="sym">{symbol}</span>
        </div>
        <div className="skeleton">불러오는 중…</div>
      </div>
    );
  }

  if (!quote.ok) {
    return (
      <div className={`card ${active ? "active" : ""}`} onClick={onClick}>
        <span className="edge flat" />
        <div className="row1">
          <span className="name">{label}</span>
          <span className="sym">{symbol}</span>
        </div>
        <div className="na">데이터 없음</div>
        <div className="na-sub">시세를 가져오지 못했습니다</div>
      </div>
    );
  }

  const d = dirClass(quote.change);

  return (
    <div className={`card ${active ? "active" : ""}`} onClick={onClick}>
      <span className={`edge ${d}`} />
      <div className="row1">
        <span className="name">{label}</span>
        <span className="sym">{symbol}</span>
      </div>
      <div className={`price ${d}`}>
        {fmtNum(quote.price, digits)}
        {unit ? <span style={{ fontSize: 13, color: "var(--muted)" }}> {unit}</span> : null}
      </div>
      <div className={`chg ${d}`}>
        <span>
          {arrow(quote.change)} {fmtNum(Math.abs(quote.change), digits)}
        </span>
        <span className={`pill ${d}`}>
          {quote.changePct == null
            ? "—"
            : `${quote.change >= 0 ? "+" : "-"}${fmtNum(Math.abs(quote.changePct), 2)}%`}
        </span>
      </div>
    </div>
  );
}

// ── 메인 ───────────────────────────────────────────
export default function Page() {
  const [quotes, setQuotes] = useState({});
  const [updatedAt, setUpdatedAt] = useState(null);
  const [error, setError] = useState(null);
  const [selected, setSelected] = useState(null);
  const [rangeKey, setRangeKey] = useState("1d");
  const [history, setHistory] = useState(null);
  const [histLoading, setHistLoading] = useState(false);
  const [news, setNews] = useState({});
  const newsReqRef = useRef(new Set());
  const timerRef = useRef(null);

  const loadQuotes = useCallback(async () => {
    try {
      const res = await fetch(`/api/quote?symbols=${encodeURIComponent(ALL_SYMBOLS)}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const map = {};
      for (const q of data.quotes || []) map[q.symbol] = q;
      setQuotes(map);
      setUpdatedAt(data.updatedAt || Date.now());
      setError(null);
    } catch (e) {
      setError(String(e?.message || e));
    }
  }, []);

  // 최초 + 30초 주기 갱신
  useEffect(() => {
    loadQuotes();
    timerRef.current = setInterval(loadQuotes, REFRESH_MS);
    return () => clearInterval(timerRef.current);
  }, [loadQuotes]);

  // ±3% 이상 움직인 종목에 대해 뉴스 근거를 1회 조회(세션 중 심볼당 1회).
  useEffect(() => {
    const movers = getMovers(quotes, ALL, MOVE_THRESHOLD);
    movers.forEach(({ cfg }) => {
      if (newsReqRef.current.has(cfg.symbol)) return;
      newsReqRef.current.add(cfg.symbol);
      setNews((prev) => ({ ...prev, [cfg.symbol]: { loading: true } }));
      fetch(`/api/news?q=${encodeURIComponent(newsQuery(cfg))}&limit=3`, {
        cache: "no-store",
      })
        .then((r) => r.json())
        .then((d) =>
          setNews((prev) => ({
            ...prev,
            [cfg.symbol]: d.ok ? { items: d.items } : { error: true },
          }))
        )
        .catch(() =>
          setNews((prev) => ({ ...prev, [cfg.symbol]: { error: true } }))
        );
    });
  }, [quotes]);

  const loadHistory = useCallback(async (symbol, rkey) => {
    const r = RANGES.find((x) => x.key === rkey) || RANGES[0];
    setHistLoading(true);
    try {
      const res = await fetch(
        `/api/history?symbol=${encodeURIComponent(symbol)}&range=${r.range}&interval=${r.interval}`,
        { cache: "no-store" }
      );
      const data = await res.json();
      setHistory(data.ok ? data : { ok: false });
    } catch {
      setHistory({ ok: false });
    } finally {
      setHistLoading(false);
    }
  }, []);

  const openChart = useCallback(
    (symbol) => {
      setSelected(symbol);
      setHistory(null);
      loadHistory(symbol, rangeKey);
    },
    [loadHistory, rangeKey]
  );

  const changeRange = useCallback(
    (rkey) => {
      setRangeKey(rkey);
      if (selected) loadHistory(selected, rkey);
    },
    [selected, loadHistory]
  );

  const renderCards = (list) =>
    list.map((cfg) => (
      <Card
        key={cfg.symbol}
        symbol={cfg.symbol}
        label={cfg.label}
        digits={cfg.digits}
        unit={cfg.unit}
        quote={quotes[cfg.symbol]}
        active={selected === cfg.symbol}
        onClick={() => openChart(cfg.symbol)}
      />
    ));

  const okCount = Object.values(quotes).filter((q) => q?.ok).length;
  const selCfg = selected ? CFG[selected] : null;

  return (
    <div className="wrap">
      <TickerBar quotes={quotes} items={TICKER} onSelect={openChart} />

      <div className="topbar">
        <div className="brand">
          <span className="dot" />
          <span>
            <b>GLOBAL MARKET</b> <span className="sub">// 실시간 터미널</span>
          </span>
        </div>
        <div className="status">
          <span className="live">● 30초 자동 갱신</span>
          <span>
            마지막 갱신: <b style={{ color: "var(--text)" }}>{fmtTime(updatedAt)}</b>
          </span>
          {error ? <span className="err">연결 오류</span> : null}
        </div>
      </div>

      <MarketInsights
        quotes={quotes}
        groups={{
          usIndices: US_INDICES,
          krIndices: KR_INDICES,
          usStocks: US_STOCKS,
          krStocks: KR_STOCKS,
          fx: FX,
        }}
      />

      <MoversNews
        movers={getMovers(quotes, ALL, MOVE_THRESHOLD)}
        news={news}
        threshold={MOVE_THRESHOLD}
      />

      <div className="section-title">미국 주요 지수</div>
      <div className="grid idx">{renderCards(US_INDICES)}</div>

      <div className="section-title">미국 대표 종목</div>
      <div className="grid eq">{renderCards(US_STOCKS)}</div>

      <div className="section-title">한국 주요 지수</div>
      <div className="grid idx">{renderCards(KR_INDICES)}</div>

      <div className="section-title">한국 대표 종목</div>
      <div className="grid eq">{renderCards(KR_STOCKS)}</div>

      <div className="section-title">환율</div>
      <div className="grid idx">{renderCards(FX)}</div>

      {selected ? (
        <div className="chart-panel">
          <div className="chart-head">
            <div className="title">
              {(selCfg && selCfg.label) || selected}
              <small>{selected}</small>
            </div>
            <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <div className="ranges">
                {RANGES.map((r) => (
                  <button
                    key={r.key}
                    className={rangeKey === r.key ? "on" : ""}
                    onClick={() => changeRange(r.key)}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
              <button className="close-btn" onClick={() => setSelected(null)}>
                닫기 ✕
              </button>
            </div>
          </div>

          {histLoading ? (
            <div style={{ color: "var(--muted)", padding: "40px 0", textAlign: "center" }}>
              차트 불러오는 중…
            </div>
          ) : history && history.ok ? (
            <>
              <Sparkline
                points={history.points}
                prevClose={history.prevClose}
                digits={selCfg ? selCfg.digits : 2}
              />
              <TechnicalOutlook
                points={history.points}
                quote={quotes[selected]}
                rangeLabel={(RANGES.find((r) => r.key === rangeKey) || RANGES[0]).label}
                digits={selCfg ? selCfg.digits : 2}
              />
            </>
          ) : (
            <div style={{ color: "var(--red)", padding: "40px 0", textAlign: "center" }}>
              추이 데이터 없음
            </div>
          )}
        </div>
      ) : (
        <div style={{ color: "var(--muted)", fontSize: 12, marginTop: 24 }}>
          ▸ 카드를 클릭하면 가격 추이 차트가 열립니다.
        </div>
      )}

      <div className="foot">
        데이터: Yahoo Finance 공개 chart 엔드포인트 (API 키 불필요) · 표시 항목{" "}
        {okCount}/{ALL.length} 정상 · 모든 값은 실제 시세이며 더미 데이터는 사용하지
        않습니다.
        <br />
        지연/휴장 등으로 값을 못 가져오면 해당 카드에 “데이터 없음”으로 표시됩니다.
        한국 종목 가격은 원(KRW) 기준입니다.
      </div>
    </div>
  );
}
