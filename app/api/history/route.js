import { fetchChart } from "../../../lib/yahoo";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const symbol = searchParams.get("symbol");
  const range = searchParams.get("range") || "1d";
  const interval = searchParams.get("interval") || "5m";

  if (!symbol) {
    return Response.json(
      { ok: false, error: "symbol 파라미터가 필요합니다." },
      { status: 400 }
    );
  }

  try {
    const r = await fetchChart(symbol, { range, interval });
    const ts = r.timestamp || [];
    const closes = r.indicators?.quote?.[0]?.close || [];

    const points = [];
    for (let i = 0; i < ts.length; i++) {
      if (closes[i] != null) {
        points.push({ t: ts[i] * 1000, c: closes[i] });
      }
    }

    return Response.json(
      {
        ok: true,
        symbol,
        prevClose: r.meta?.chartPreviousClose ?? r.meta?.previousClose ?? null,
        currency: r.meta?.currency || null,
        points,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (e) {
    return Response.json(
      { ok: false, symbol, error: String(e?.message || e) },
      { status: 502 }
    );
  }
}
