import { fetchChart } from "../../../lib/yahoo";

// 항상 동적으로 실행(캐시 금지) — 실시간 시세이므로.
export const dynamic = "force-dynamic";
export const revalidate = 0;

// 가격류 필드는 양수만 유효(0/음수/누락은 null 처리).
const pos = (v) => (typeof v === "number" && v > 0 ? v : null);

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const symbols = (searchParams.get("symbols") || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  if (symbols.length === 0) {
    return Response.json(
      { ok: false, error: "symbols 파라미터가 필요합니다." },
      { status: 400 }
    );
  }

  const quotes = await Promise.all(
    symbols.map(async (symbol) => {
      try {
        const r = await fetchChart(symbol, { range: "1d", interval: "5m" });
        const m = r.meta || {};
        const price = m.regularMarketPrice;
        const prev = m.chartPreviousClose ?? m.previousClose;

        // 가짜/추정 값은 절대 넣지 않는다. 핵심 값이 없으면 실패로 처리.
        if (price == null || prev == null) {
          return { symbol, ok: false, error: "시세 필드 없음" };
        }

        return {
          symbol,
          ok: true,
          name: m.shortName || m.longName || symbol,
          price,
          prevClose: prev,
          change: price - prev,
          changePct: prev ? ((price - prev) / prev) * 100 : null,
          currency: m.currency || null,
          marketTime: m.regularMarketTime ? m.regularMarketTime * 1000 : null,
          marketState: m.marketState || null,
          // 휴장 등으로 0이 오는 경우가 있어 양수만 유효값으로 취급(가격은 0일 수 없음).
          dayHigh: pos(m.regularMarketDayHigh),
          dayLow: pos(m.regularMarketDayLow),
          week52High: pos(m.fiftyTwoWeekHigh),
          week52Low: pos(m.fiftyTwoWeekLow),
          volume: m.regularMarketVolume ?? null,
        };
      } catch (e) {
        return { symbol, ok: false, error: String(e?.message || e) };
      }
    })
  );

  return Response.json(
    { ok: true, updatedAt: Date.now(), quotes },
    { headers: { "Cache-Control": "no-store" } }
  );
}
