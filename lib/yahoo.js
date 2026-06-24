// 키 없이 호출되는 Yahoo Finance 공개 chart 엔드포인트 래퍼.
// 주식 / 지수 / 환율 모두 동일한 엔드포인트로 조회 가능.
const BASE = "https://query1.finance.yahoo.com/v8/finance/chart/";
const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 " +
  "(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

export async function fetchChart(symbol, { range = "1d", interval = "5m" } = {}) {
  const url = `${BASE}${encodeURIComponent(symbol)}?range=${encodeURIComponent(
    range
  )}&interval=${encodeURIComponent(interval)}`;

  const res = await fetch(url, {
    headers: { "User-Agent": UA, Accept: "application/json" },
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Yahoo HTTP ${res.status}`);
  }

  const json = await res.json();
  const err = json?.chart?.error;
  if (err) {
    throw new Error(err.description || "Yahoo chart error");
  }
  const result = json?.chart?.result?.[0];
  if (!result) {
    throw new Error("결과 없음");
  }
  return result;
}
