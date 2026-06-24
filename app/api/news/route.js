// 키 없이 호출되는 Google News RSS로 종목 관련 최신 헤드라인을 가져온다.
// (등락 근거 확인용 — 실제 기사 헤드라인만 반환, 내용 생성/추정 없음)
export const dynamic = "force-dynamic";
export const revalidate = 0;

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 " +
  "(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

function decodeEntities(s) {
  if (!s) return "";
  return s
    .replace(/<!\[CDATA\[(.*?)\]\]>/gs, "$1")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/<[^>]+>/g, "")
    .trim();
}

function pick(block, tag) {
  const m = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i"));
  return m ? m[1] : "";
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q");
  const limit = Math.min(Number(searchParams.get("limit") || 4), 8);
  if (!q) {
    return Response.json({ ok: false, error: "q 파라미터가 필요합니다." }, { status: 400 });
  }

  const url =
    "https://news.google.com/rss/search?q=" +
    encodeURIComponent(q) +
    "&hl=ko&gl=KR&ceid=KR:ko";

  try {
    const res = await fetch(url, {
      headers: { "User-Agent": UA, Accept: "application/rss+xml, text/xml" },
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`News HTTP ${res.status}`);
    const xml = await res.text();

    const items = [];
    const blocks = xml.split(/<item>/i).slice(1);
    for (const b of blocks) {
      const rawTitle = decodeEntities(pick(b, "title"));
      const link = decodeEntities(pick(b, "link"));
      const pubDate = decodeEntities(pick(b, "pubDate"));
      const source = decodeEntities(pick(b, "source")) || null;

      // Google News 제목은 "헤드라인 - 매체" 형태 → 매체명 분리
      let title = rawTitle;
      if (source && title.endsWith(` - ${source}`)) {
        title = title.slice(0, -(source.length + 3)).trim();
      }
      if (!title) continue;

      items.push({
        title,
        source,
        link,
        pubDate: pubDate ? new Date(pubDate).getTime() : null,
      });
      if (items.length >= limit) break;
    }

    return Response.json(
      { ok: true, q, count: items.length, items },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (e) {
    return Response.json({ ok: false, q, error: String(e?.message || e) }, { status: 502 });
  }
}
