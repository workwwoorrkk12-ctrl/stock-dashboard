"use client";

import { useEffect, useRef, useState } from "react";
import s from "./tv.module.css";

/* ── Screen artworks (pure SVG, no external assets) ── */
const SCREENS = {
  prism: (
    <>
      <defs>
        <linearGradient id="scr-prism" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0b0b14" />
          <stop offset="100%" stopColor="#05050a" />
        </linearGradient>
        <linearGradient id="scr-beam" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#ff3b30" />
          <stop offset="20%" stopColor="#ff9500" />
          <stop offset="40%" stopColor="#ffe14d" />
          <stop offset="60%" stopColor="#34e07a" />
          <stop offset="80%" stopColor="#38b6ff" />
          <stop offset="100%" stopColor="#a06bff" />
        </linearGradient>
      </defs>
      <rect width="640" height="360" fill="url(#scr-prism)" />
      <g opacity="0.9">
        <path d="M0 240 L640 120 L640 165 L0 285 Z" fill="url(#scr-beam)" opacity="0.85" />
        <path d="M0 265 L640 145 L640 158 L0 278 Z" fill="#fff" opacity="0.25" />
      </g>
      <circle cx="500" cy="90" r="46" fill="#ff4fd8" opacity="0.55" />
      <circle cx="120" cy="80" r="30" fill="#38b6ff" opacity="0.5" />
      <circle cx="230" cy="300" r="26" fill="#34e07a" opacity="0.45" />
    </>
  ),
  landscape: (
    <>
      <defs>
        <linearGradient id="scr-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2a1a5e" />
          <stop offset="55%" stopColor="#c0397a" />
          <stop offset="100%" stopColor="#ff9d5c" />
        </linearGradient>
      </defs>
      <rect width="640" height="360" fill="url(#scr-sky)" />
      <circle cx="430" cy="205" r="58" fill="#ffd76e" />
      <path d="M0 265 L110 190 L205 265 Z" fill="#1b1038" />
      <path d="M140 265 L280 150 L420 265 Z" fill="#241247" />
      <path d="M360 265 L480 185 L640 265 Z" fill="#180d33" />
      <rect y="265" width="640" height="95" fill="#0e0721" />
      <rect y="265" width="640" height="30" fill="#ff9d5c" opacity="0.18" />
    </>
  ),
  gaming: (
    <>
      <rect width="640" height="360" fill="#05060c" />
      <g stroke="#38b6ff" strokeWidth="1" opacity="0.5">
        {Array.from({ length: 13 }, (_, i) => (
          <line key={i} x1={i * 53} y1="180" x2={320 + (i * 53 - 320) * 2.2} y2="360" />
        ))}
        <line x1="0" y1="220" x2="640" y2="220" />
        <line x1="0" y1="260" x2="640" y2="260" />
        <line x1="0" y1="315" x2="640" y2="315" />
      </g>
      <path d="M320 60 L365 145 L275 145 Z" fill="#a06bff" />
      <rect x="298" y="145" width="44" height="36" fill="#7aa2ff" />
      <text x="320" y="230" textAnchor="middle" fill="#fff" fontSize="30" fontWeight="800" fontFamily="inherit">
        144Hz
      </text>
    </>
  ),
  art: (
    <>
      <rect width="640" height="360" fill="#101014" />
      <rect x="70" y="46" width="500" height="268" fill="#f4efe6" />
      <circle cx="250" cy="160" r="62" fill="#e4572e" />
      <rect x="330" y="110" width="150" height="150" fill="#17335f" transform="rotate(12 405 185)" />
      <path d="M120 270 Q 320 200 520 262" stroke="#111" strokeWidth="9" fill="none" />
    </>
  ),
};

/* ── TV mockup ── */
function Tv({ screen = "prism", height = 360 }) {
  return (
    <svg viewBox="0 0 700 452" style={{ width: "100%", height: "auto", maxHeight: height }} role="img" aria-label="Samsung Micro RGB TV">
      <rect x="28" y="20" width="644" height="368" rx="6" fill="#0a0a0c" />
      <rect x="30" y="22" width="640" height="360" rx="4" fill="#000" />
      <g transform="translate(30,22)">
        <clipPath id={`clip-${screen}`}>
          <rect width="640" height="360" rx="4" />
        </clipPath>
        <g clipPath={`url(#clip-${screen})`}>{SCREENS[screen]}</g>
      </g>
      <rect x="318" y="388" width="64" height="10" rx="2" fill="#26262a" />
      <path d="M270 398 h160 l26 34 h-212 Z" fill="#1c1c20" />
      <ellipse cx="350" cy="440" rx="150" ry="7" fill="#000" opacity="0.12" />
    </svg>
  );
}

/* ── TV with a live YouTube screen ── */
function parseYouTubeId(text) {
  const m = String(text).trim().match(
    /(?:youtube\.com\/(?:watch\?[^#]*v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})|^([\w-]{11})$/
  );
  return m ? m[1] || m[2] : null;
}

function TvYouTube() {
  const [input, setInput] = useState("");
  const [videoId, setVideoId] = useState("LXb3EKWsInQ"); // 4K HDR nature demo
  const [error, setError] = useState(false);

  const play = () => {
    const id = parseYouTubeId(input);
    if (id) {
      setVideoId(id);
      setError(false);
      setInput("");
    } else {
      setError(true);
    }
  };

  return (
    <div>
      <div className={s.ytWrap}>
        <svg viewBox="0 0 700 452" style={{ width: "100%", height: "auto" }} aria-hidden>
          <rect x="28" y="20" width="644" height="368" rx="6" fill="#0a0a0c" />
          <rect x="30" y="22" width="640" height="360" rx="4" fill="#000" />
          <rect x="318" y="388" width="64" height="10" rx="2" fill="#26262a" />
          <path d="M270 398 h160 l26 34 h-212 Z" fill="#1c1c20" />
          <ellipse cx="350" cy="440" rx="150" ry="7" fill="#000" opacity="0.12" />
        </svg>
        <iframe
          className={s.ytScreen}
          src={`https://www.youtube.com/embed/${videoId}?rel=0`}
          title="YouTube player on Micro RGB TV"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
      <form
        className={s.ytBar}
        onSubmit={(e) => {
          e.preventDefault();
          play();
        }}
      >
        <input
          className={s.ytInput}
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            setError(false);
          }}
          placeholder="유튜브 링크를 붙여넣으세요 · Paste a YouTube link"
          aria-label="YouTube link"
        />
        <button type="submit" className={s.pillBlack}>
          Play
        </button>
      </form>
      <p className={s.ytHint}>
        {error
          ? "유튜브 링크를 인식하지 못했어요. 예: https://youtu.be/영상ID"
          : "Watch it on Micro RGB — 링크를 넣고 Play를 누르면 TV에서 바로 재생됩니다."}
      </p>
    </div>
  );
}

function TvSide() {
  return (
    <svg viewBox="0 0 700 452" style={{ width: "100%", height: "auto" }} role="img" aria-label="Monolith Edge design side profile">
      <rect x="330" y="20" width="14" height="368" rx="3" fill="#101013" />
      <rect x="333" y="24" width="3" height="360" fill="#3a3a40" />
      <rect x="318" y="388" width="40" height="10" rx="2" fill="#26262a" />
      <path d="M300 398 h76 l20 34 h-116 Z" fill="#1c1c20" />
      <ellipse cx="340" cy="440" rx="110" ry="7" fill="#000" opacity="0.12" />
    </svg>
  );
}

/* ── Small inline icons ── */
const I = {
  search: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>,
  cart: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="9" cy="20" r="1.6" /><circle cx="17" cy="20" r="1.6" /><path d="M3 4h2l2.4 12h10.2L20 8H6" /></svg>,
  user: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></svg>,
  truck: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M2 6h11v10H2zM13 9h4l3 3v4h-7z" /><circle cx="6.5" cy="17.5" r="1.8" /><circle cx="16.5" cy="17.5" r="1.8" /></svg>,
  shield: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M12 3l7 3v5c0 5-3.3 8.3-7 10-3.7-1.7-7-5-7-10V6z" /><path d="m9 12 2 2 4-4.5" /></svg>,
  tool: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M14.5 6.5a4 4 0 0 0-5.6 5L4 16.4V20h3.6l4.9-4.9a4 4 0 0 0 5-5.6L14.6 12l-2.6-2.6z" /></svg>,
  pixel: <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><rect x="3" y="3" width="7.5" height="7.5" rx="1.5" /><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5" /><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5" /><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5" /></svg>,
  ai: <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1" /><circle cx="12" cy="12" r="4.5" /></svg>,
  game: <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M6.5 7h11a5 5 0 0 1 5 5.5l-.6 3.3a2.8 2.8 0 0 1-4.9 1.3L15.6 15H8.4L7 17.1a2.8 2.8 0 0 1-4.9-1.3l-.6-3.3A5 5 0 0 1 6.5 7z" /><path d="M8 10v4M6 12h4M16 11h.01M18 13h.01" /></svg>,
  sound: <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M4 9v6h4l5 4V5L8 9z" /><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" /></svg>,
  up: <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M3 17 9 11l4 4 8-8" /><path d="M15 7h6v6" /></svg>,
  eye: <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></svg>,
  chat: <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M21 12a8 8 0 0 1-8 8H4l2.2-3.3A8 8 0 1 1 21 12z" /><path d="M8.5 12h.01M12 12h.01M15.5 12h.01" /></svg>,
};

/* ── Data ── */
const SIZES = [
  { inch: 55, price: 1899, was: 2499, model: "MRE55R85HAUXXU" },
  { inch: 65, price: 2399, was: 3299, model: "MRE65R85HAUXXU" },
  { inch: 75, price: 3499, was: 4399, model: "MRE75R85HAUXXU" },
];

const GALLERY = [
  { key: "prism", label: "Front" },
  { key: "landscape", label: "Lifestyle" },
  { key: "gaming", label: "Gaming" },
  { key: "art", label: "Ambient" },
  { key: "side", label: "Side" },
];

const SPEC_GROUPS = [
  {
    title: "Video",
    rows: [
      ["Display Type", "Micro RGB"],
      ["Screen Size", "65\""],
      ["Resolution", "3,840 × 2,160 (4K UHD)"],
      ["Colour", "Micro RGB Precision Color 100 (100% BT.2020)"],
      ["Picture Engine", "Micro RGB AI Engine Pro"],
      ["HDR", "HDR10+ / Advanced HDR tone mapping"],
      ["Motion", "Motion Xcelerator 144Hz"],
      ["Upscaling", "4K AI Upscaling Pro"],
    ],
  },
  {
    title: "Audio",
    rows: [
      ["Sound Output (RMS)", "30W"],
      ["Speaker Type", "2.1CH"],
      ["Object Tracking Sound", "OTS Lite"],
      ["Dolby", "Dolby Atmos"],
      ["Q-Symphony", "Yes"],
      ["Adaptive Sound", "Adaptive Sound Pro"],
    ],
  },
  {
    title: "Smart Service",
    rows: [
      ["Operating System", "One UI Tizen"],
      ["Vision AI Companion", "Yes"],
      ["Bixby / Voice Assistant", "Yes"],
      ["Samsung Gaming Hub", "Yes"],
      ["SmartThings Hub", "Built-in"],
      ["Knox Security", "Yes"],
    ],
  },
  {
    title: "Connectivity",
    rows: [
      ["HDMI", "4 × HDMI 2.1 (4K 144Hz)"],
      ["USB", "2 × USB-A"],
      ["Wi-Fi", "Wi-Fi 5"],
      ["Bluetooth", "BT 5.3"],
      ["eARC", "Yes (HDMI 3)"],
      ["Tuner", "Terrestrial / Cable / Satellite"],
    ],
  },
  {
    title: "Design",
    rows: [
      ["Design", "Monolith Edge Design"],
      ["Colour", "Titan Black"],
      ["Stand Type", "Hexagon Plate"],
      ["Dimensions (w/o stand)", "1444.3 × 826.9 × 26.9 mm"],
      ["Weight (w/o stand)", "22.5 kg"],
      ["VESA", "400 × 300 mm"],
    ],
  },
  {
    title: "Power & Eco",
    rows: [
      ["Power Supply", "AC 220-240V 50/60Hz"],
      ["Energy Class", "F"],
      ["Eco Sensor", "Yes"],
      ["AI Energy Mode", "Yes"],
    ],
  },
];

const REVIEWS = [
  {
    stars: 5,
    title: "Colour like nothing I have seen",
    body: "Upgraded from a 2021 QLED and the difference is astonishing. Micro RGB colours are unbelievably vivid without looking oversaturated, and dark scenes stay clean with zero blooming.",
    meta: "James T · 12 June 2026",
  },
  {
    stars: 5,
    title: "Gaming on this is superb",
    body: "4K 144Hz from my PC is buttery smooth and input lag is imperceptible. Gaming Hub means I stream Xbox titles without a console. VRR works flawlessly with FreeSync Premium Pro.",
    meta: "Priya S · 30 May 2026",
  },
  {
    stars: 4,
    title: "Stunning picture, sound is decent",
    body: "Picture quality is 10/10 and the Monolith design looks premium on the wall. Built-in sound is good for the slim chassis, but pair it with a soundbar and Q-Symphony to do it justice.",
    meta: "Mark W · 18 May 2026",
  },
];

const FAQS = [
  {
    q: "What is Micro RGB and how is it different from Neo QLED?",
    a: "Micro RGB replaces the conventional backlight with an ultra-fine array of individually controlled red, green and blue micro-scale LEDs. Because each colour is emitted directly rather than filtered from white light, the R85H reproduces 100% of the BT.2020 colour space with precise local control — deeper blacks, brighter highlights and purer colour than a quantum-dot backlight.",
  },
  {
    q: "Does the R85H support 4K 144Hz gaming?",
    a: "Yes. All four HDMI 2.1 inputs support 4K at up to 144Hz with Motion Xcelerator 144Hz, plus VRR with AMD FreeSync Premium Pro and Auto Low Latency Mode for tear-free, responsive play on next-gen consoles and high-performance PCs.",
  },
  {
    q: "What is Samsung Vision AI?",
    a: "Vision AI is the on-device intelligence built into the 2026 screen line-up. It automatically optimises picture and sound for every scene, upscales content to 4K with AI Upscaling Pro, and adds companion features such as Click to Search and Live Translate.",
  },
  {
    q: "Is wall mounting included?",
    a: "The TV supports the standard 400 × 300 VESA pattern and is compatible with the Slim-Fit wall mount (sold separately). A professional wall-mount installation service can be added at checkout.",
  },
];

const RELATED = [
  { name: "2026 R85H 55\" 4K Micro RGB Vision AI TV", price: "£1,899.00", was: "£2,499.00", screen: "prism" },
  { name: "2026 R85H 75\" 4K Micro RGB Vision AI TV", price: "£3,499.00", was: "£4,399.00", screen: "landscape" },
  { name: "2026 S95F 65\" OLED 4K Vision AI TV", price: "£2,199.00", was: "£2,899.00", screen: "art" },
  { name: "2026 QN90F 65\" Neo QLED 4K Vision AI TV", price: "£1,799.00", was: "£2,399.00", screen: "gaming" },
];

const TABS = [
  { id: "highlights", label: "Highlights" },
  { id: "specs", label: "Specs" },
  { id: "reviews", label: "Reviews" },
  { id: "faq", label: "Q&A" },
];

const gbp = (n) => "£" + n.toLocaleString("en-GB", { minimumFractionDigits: 2 });

function Stars({ n }) {
  return <span className={s.stars} aria-label={`${n} out of 5 stars`}>{"★".repeat(n)}{"☆".repeat(5 - n)}</span>;
}

export default function TvProductPage() {
  const [shot, setShot] = useState(0);
  const [size, setSize] = useState(1); // 65"
  const [openSpecs, setOpenSpecs] = useState(() => new Set([0, 1]));
  const [openFaq, setOpenFaq] = useState(0);
  const [activeTab, setActiveTab] = useState("highlights");
  const ticking = useRef(false);

  const sel = SIZES[size];

  useEffect(() => {
    const onScroll = () => {
      if (ticking.current) return;
      ticking.current = true;
      requestAnimationFrame(() => {
        ticking.current = false;
        let current = TABS[0].id;
        for (const t of TABS) {
          const el = document.getElementById(t.id);
          if (el && el.getBoundingClientRect().top <= 120) current = t.id;
        }
        setActiveTab(current);
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const jump = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const toggleSpec = (i) =>
    setOpenSpecs((prev) => {
      const next = new Set(prev);
      next.has(i) ? next.delete(i) : next.add(i);
      return next;
    });

  return (
    <div className={s.page}>
      {/* ── GNB ── */}
      <header className={s.gnb}>
        <div className={s.gnbInner}>
          <div className={s.logo}>Samsung</div>
          <nav className={s.gnbMenu} aria-label="Categories">
            {["Shop", "Mobile", "TV & AV", "Home Appliances", "Computing", "Displays", "Offers", "Support"].map((m) => (
              <button key={m} className={s.gnbLink}>{m}</button>
            ))}
          </nav>
          <div className={s.gnbIcons}>
            <button className={s.iconBtn} aria-label="Search">{I.search}</button>
            <button className={s.iconBtn} aria-label="Cart">{I.cart}</button>
            <button className={s.iconBtn} aria-label="Account">{I.user}</button>
          </div>
        </div>
      </header>

      {/* ── Sticky anchor bar ── */}
      <div className={s.anchorBar}>
        <div className={s.anchorInner}>
          <span className={s.anchorName}>2026 R85H {sel.inch}&quot; 4K Micro RGB Vision AI TV</span>
          <nav className={s.anchorTabs} aria-label="Page sections">
            {TABS.map((t) => (
              <button
                key={t.id}
                className={`${s.anchorTab} ${activeTab === t.id ? s.anchorTabActive : ""}`}
                onClick={() => jump(t.id)}
              >
                {t.label}
              </button>
            ))}
          </nav>
          <div className={s.anchorBuy}>
            <span className={s.anchorPrice}>{gbp(sel.price)}</span>
            <button className={s.pillBlack}>Buy now</button>
          </div>
        </div>
      </div>

      <div className={s.container}>
        <nav className={s.breadcrumb} aria-label="Breadcrumb">
          <span>Home</span>/<span>TV &amp; AV</span>/<span>TVs</span>/<span>Micro RGB</span>/
          <b>R85H {sel.inch}&quot; Micro RGB</b>
        </nav>

        {/* ── Buying zone ── */}
        <section className={s.buyZone}>
          <div className={s.gallery}>
            <div className={s.mainImage}>
              <span className={s.badgeNew}>NEW</span>
              {GALLERY[shot].key === "side" ? <TvSide /> : <Tv screen={GALLERY[shot].key} />}
              <span className={s.zoomHint}>Hover to zoom · {GALLERY[shot].label}</span>
            </div>
            <div className={s.thumbs}>
              {GALLERY.map((g, i) => (
                <button
                  key={g.key}
                  className={`${s.thumb} ${i === shot ? s.thumbActive : ""}`}
                  onClick={() => setShot(i)}
                  aria-label={`View ${g.label}`}
                >
                  {g.key === "side" ? <TvSide /> : <Tv screen={g.key} height={44} />}
                </button>
              ))}
            </div>
          </div>

          <div className={s.buyBox}>
            <div className={s.eyebrow}>Micro RGB · 2026</div>
            <h1 className={s.prodTitle}>
              2026 R85H {sel.inch} inch 4K Micro RGB Samsung Vision AI TV
            </h1>
            <div className={s.ratingRow}>
              <Stars n={5} />
              <span>4.8 (124)</span>
              <a href="#reviews" onClick={(e) => { e.preventDefault(); jump("reviews"); }} style={{ color: "#1428a0", fontWeight: 700 }}>
                Read reviews
              </a>
            </div>
            <div className={s.modelCode}>Model: {sel.model}</div>

            <ul className={s.usps}>
              <li>Micro RGB Precision Color 100 — 100% BT.2020 colour volume</li>
              <li>Samsung Vision AI with 4K AI Upscaling Pro</li>
              <li>Motion Xcelerator 144Hz &amp; FreeSync Premium Pro on all 4 HDMI</li>
              <li>Dolby Atmos with Object Tracking Sound Lite</li>
            </ul>

            <p className={s.optLabel}>
              Screen size <span>· What size is right for me?</span>
            </p>
            <div className={s.sizeGrid} role="radiogroup" aria-label="Screen size">
              {SIZES.map((sz, i) => (
                <button
                  key={sz.inch}
                  role="radio"
                  aria-checked={i === size}
                  className={`${s.sizeCard} ${i === size ? s.sizeCardActive : ""}`}
                  onClick={() => setSize(i)}
                >
                  <span className={s.sizeIn}>{sz.inch}&quot;</span>
                  <span className={s.sizePrice}>{gbp(sz.price)}</span>
                </button>
              ))}
            </div>

            <p className={s.optLabel}>Colour</p>
            <div className={s.colorRow}>
              <span className={s.swatch} aria-hidden />
              <span className={s.swatchName}>Titan Black</span>
            </div>

            <div className={s.priceBox}>
              <span className={s.priceNow}>{gbp(sel.price)}</span>
              <span className={s.priceWas}>{gbp(sel.was)}</span>
              <span className={s.saveBadge}>Save {gbp(sel.was - sel.price)}</span>
              <p className={s.finance}>
                From <b>{gbp(Math.round((sel.price / 36) * 100) / 100)}/mo</b> for 36 months at 0% APR, or pay in full
              </p>
            </div>

            <div className={s.tradeIn}>
              <div>
                <h4>Trade-in and save</h4>
                <p>Get up to £300 off when you trade in your old TV</p>
              </div>
              <button className={s.tradeLink}>Add trade-in</button>
            </div>

            <div className={s.ctaRow}>
              <button className={s.ctaBuy}>Buy now</button>
              <button className={s.ctaCart}>Add to basket</button>
            </div>

            <div className={s.benefits}>
              <div className={s.benefit}>{I.truck}<span>Free delivery &amp; setup</span></div>
              <div className={s.benefit}>{I.shield}<span>5 year panel warranty</span></div>
              <div className={s.benefit}>{I.tool}<span>Wall-mount service</span></div>
            </div>
          </div>
        </section>

        {/* ── Highlights strip ── */}
        <section id="highlights" className={s.featStrip}>
          <div className={s.featItem}>
            {I.pixel}
            <h4>Micro RGB</h4>
            <p>Ultra-fine RGB micro LEDs, individually controlled</p>
          </div>
          <div className={s.featItem}>
            {I.ai}
            <h4>Samsung Vision AI</h4>
            <p>A screen that recognises, optimises and assists</p>
          </div>
          <div className={s.featItem}>
            {I.game}
            <h4>Motion Xcelerator 144Hz</h4>
            <p>4K 144Hz, VRR &amp; ALLM on all four HDMI inputs</p>
          </div>
          <div className={s.featItem}>
            {I.sound}
            <h4>Dolby Atmos &amp; OTS Lite</h4>
            <p>Sound that tracks the action across the screen</p>
          </div>
        </section>
      </div>

      {/* ── Hero: Micro RGB ── */}
      <section className={s.heroDark}>
        <div className={s.sectionTag}>2026 Micro RGB</div>
        <h2 className={s.heroTitle}>Micro RGB</h2>
        <p className={s.heroSub}>
          A new era of colour begins. Ultra-fine red, green and blue micro LEDs light every scene
          with colour purity beyond conventional displays.
        </p>
        <div className={s.heroTv}><Tv screen="prism" height={520} /></div>
        <p className={s.disclaim}>Screen images simulated. Micro RGB layer representation for illustrative purposes.</p>
      </section>

      {/* ── Precision Color ── */}
      <section className={s.dark}>
        <div className={s.narrow}>
          <div className={s.split}>
            <div className={s.splitCopy}>
              <div className={s.sectionTag}>Picture quality</div>
              <h3>Micro RGB Precision Color 100</h3>
              <p>
                By emitting red, green and blue light directly — instead of filtering a white
                backlight — the R85H reproduces 100% of the BT.2020 colour space. Every hue arrives
                on screen exactly as the creator intended, from neon signage to subtle skin tones.
              </p>
              <div className={s.statRow}>
                <div className={s.stat}><b>100%</b><span>BT.2020 colour area</span></div>
                <div className={s.stat}><b>RGB</b><span>Direct micro LED emission</span></div>
                <div className={s.stat}><b>4K</b><span>3,840 × 2,160 resolution</span></div>
              </div>
            </div>
            <TvYouTube />
          </div>
        </div>
      </section>

      {/* ── Vision AI ── */}
      <section className={s.darkAlt}>
        <div className={s.narrow}>
          <div className={s.secHead}>
            <div className={s.sectionTag}>Samsung Vision AI</div>
            <h2 className={s.secTitle}>A screen that thinks ahead</h2>
            <p className={s.secDesc}>
              Powered by the Micro RGB AI Engine Pro, Vision AI analyses every frame with deep
              learning to sharpen contrast, tune colour and upscale whatever you watch.
            </p>
          </div>
          <div className={s.aiGrid}>
            <div className={s.aiCard}>
              {I.up}
              <h4>4K AI Upscaling Pro</h4>
              <p>Deep-learning networks rebuild HD and SD content close to pristine 4K, frame by frame.</p>
            </div>
            <div className={s.aiCard}>
              {I.eye}
              <h4>Real Depth Enhancer</h4>
              <p>Boosts foreground contrast the way the human eye perceives depth, so subjects pop off the screen.</p>
            </div>
            <div className={s.aiCard}>
              {I.search}
              <h4>Click to Search</h4>
              <p>Spot an actor, outfit or place you like? Ask on screen and get instant context while you watch.</p>
            </div>
            <div className={s.aiCard}>
              {I.chat}
              <h4>Live Translate</h4>
              <p>Real-time AI translation of foreign-language broadcasts, subtitled instantly on device.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Gaming ── */}
      <section className={s.dark}>
        <div className={s.narrow}>
          <div className={`${s.split} ${s.splitRev}`}>
            <div className={s.splitCopy}>
              <div className={s.sectionTag}>Gaming</div>
              <h3>Motion Xcelerator 144Hz</h3>
              <p>
                All four HDMI 2.1 inputs run 4K at 120Hz for next-gen consoles — and up to 144Hz
                for high-performance PC rigs. AMD FreeSync Premium Pro keeps every frame tear-free,
                while Samsung Gaming Hub streams top titles with no console at all.
              </p>
              <div className={s.gameBadges}>
                <span className={s.gameBadge}>4K 144Hz</span>
                <span className={s.gameBadge}>FreeSync Premium Pro</span>
                <span className={s.gameBadge}>ALLM</span>
                <span className={s.gameBadge}>Gaming Hub</span>
                <span className={s.gameBadge}>Game Bar</span>
              </div>
            </div>
            <Tv screen="gaming" />
          </div>
        </div>
      </section>

      {/* ── Sound ── */}
      <section className={s.darkAlt}>
        <div className={s.narrow}>
          <div className={s.split}>
            <div className={s.splitCopy}>
              <div className={s.sectionTag}>Sound</div>
              <h3>Sound that follows the action</h3>
              <p>
                Object Tracking Sound Lite moves audio around the screen in sync with what you see,
                while Dolby Atmos adds cinematic height and space. Add a Samsung soundbar and
                Q-Symphony plays TV speakers and soundbar in perfect harmony.
              </p>
              <div className={s.statRow}>
                <div className={s.stat}><b>30W</b><span>2.1ch sound output</span></div>
                <div className={s.stat}><b>Atmos</b><span>Dolby Atmos support</span></div>
                <div className={s.stat}><b>OTS</b><span>Object Tracking Sound Lite</span></div>
              </div>
            </div>
            <Tv screen="art" />
          </div>
        </div>
      </section>

      {/* ── Design ── */}
      <section className={s.light}>
        <div className={s.narrow}>
          <div className={s.split}>
            <div className={s.splitCopy}>
              <div className={s.sectionTag}>Design</div>
              <h3>Monolith Edge Design</h3>
              <p>
                A slim, refined profile with precision-cut edges that looks sculptural from every
                angle — on the wall or on the hexagon stand. All attention stays where it belongs:
                on the picture.
              </p>
              <div className={s.statRow}>
                <div className={s.stat}><b>26.9mm</b><span>Slim chassis depth</span></div>
                <div className={s.stat}><b>Titan Black</b><span>Premium finish</span></div>
              </div>
            </div>
            <TvSide />
          </div>
        </div>
      </section>

      {/* ── Specs ── */}
      <section id="specs" className={s.lightGray}>
        <div className={s.narrow}>
          <div className={s.secHead}>
            <h2 className={s.secTitle}>Specifications</h2>
            <p className={s.secDesc}>2026 R85H {sel.inch}&quot; 4K Micro RGB Vision AI TV · {sel.model}</p>
          </div>
          <div className={s.specsGrid}>
            {SPEC_GROUPS.map((g, i) => {
              const open = openSpecs.has(i);
              return (
                <div key={g.title} className={s.specGroup}>
                  <button className={s.specGroupTitle} onClick={() => toggleSpec(i)} aria-expanded={open}>
                    {g.title}
                    <span className={`${s.specChevron} ${open ? s.specChevronOpen : ""}`}>▾</span>
                  </button>
                  {open && (
                    <dl className={s.specRows}>
                      {g.rows.map(([k, v]) => (
                        <div key={k} className={s.specRow}>
                          <dt>{k}</dt>
                          <dd>{v}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                </div>
              );
            })}
          </div>
          <div className={s.specsFoot}>
            <button className={s.pillOutline}>See all specs</button>
          </div>
        </div>
      </section>

      {/* ── Reviews ── */}
      <section id="reviews" className={s.light}>
        <div className={s.narrow}>
          <div className={s.secHead}>
            <h2 className={s.secTitle}>Reviews</h2>
          </div>
          <div className={s.revSummary}>
            <div className={s.revScore}>
              <b>4.8</b>
              <div><Stars n={5} /></div>
              <span>Based on 124 reviews</span>
            </div>
            <div className={s.revBars}>
              {[
                [5, 88],
                [4, 24],
                [3, 8],
                [2, 3],
                [1, 1],
              ].map(([star, count]) => (
                <div key={star} className={s.revBarRow}>
                  <span>{star} star</span>
                  <div className={s.revBarTrack}>
                    <div className={s.revBarFill} style={{ width: `${(count / 124) * 100}%` }} />
                  </div>
                  <span>{count}</span>
                </div>
              ))}
            </div>
          </div>
          <div className={s.revCards}>
            {REVIEWS.map((r) => (
              <article key={r.title} className={s.revCard}>
                <Stars n={r.stars} />
                <h4>{r.title}</h4>
                <p>{r.body}</p>
                <div className={s.revMeta}>
                  {r.meta} · <span className={s.revVerified}>Verified purchase</span>
                </div>
              </article>
            ))}
          </div>
          <div className={s.specsFoot}>
            <button className={s.pillOutline}>Write a review</button>
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section id="faq" className={s.lightGray}>
        <div className={s.narrow}>
          <div className={s.secHead}>
            <h2 className={s.secTitle}>Questions &amp; Answers</h2>
          </div>
          <div className={s.faqList}>
            {FAQS.map((f, i) => (
              <div key={f.q} className={s.faqItem}>
                <button
                  className={s.faqQ}
                  onClick={() => setOpenFaq(openFaq === i ? -1 : i)}
                  aria-expanded={openFaq === i}
                >
                  {f.q}
                  <span className={`${s.specChevron} ${openFaq === i ? s.specChevronOpen : ""}`}>▾</span>
                </button>
                {openFaq === i && <p className={s.faqA}>{f.a}</p>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Related ── */}
      <section className={s.light}>
        <div className={s.narrow}>
          <div className={s.secHead}>
            <h2 className={s.secTitle}>You may also like</h2>
          </div>
          <div className={s.relGrid}>
            {RELATED.map((r) => (
              <article key={r.name} className={s.relCard}>
                <div className={s.relImg}><Tv screen={r.screen} height={120} /></div>
                <h4>{r.name}</h4>
                <span className={s.relPrice}>{r.price}</span>
                <span className={s.relWas}>{r.was}</span>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className={s.footer}>
        <div className={s.narrow}>
          <div className={s.footCols}>
            <div>
              <h5>Product &amp; Service</h5>
              <ul>
                <li><a href="#highlights" onClick={(e) => { e.preventDefault(); jump("highlights"); }}>Smartphones</a></li>
                <li><a href="#highlights" onClick={(e) => { e.preventDefault(); jump("highlights"); }}>TV &amp; Audio</a></li>
                <li><a href="#highlights" onClick={(e) => { e.preventDefault(); jump("highlights"); }}>Home Appliances</a></li>
                <li><a href="#highlights" onClick={(e) => { e.preventDefault(); jump("highlights"); }}>Computing</a></li>
              </ul>
            </div>
            <div>
              <h5>Shop</h5>
              <ul>
                <li><a href="#specs" onClick={(e) => { e.preventDefault(); jump("specs"); }}>Offers</a></li>
                <li><a href="#specs" onClick={(e) => { e.preventDefault(); jump("specs"); }}>Trade-in</a></li>
                <li><a href="#specs" onClick={(e) => { e.preventDefault(); jump("specs"); }}>Samsung Care+</a></li>
                <li><a href="#specs" onClick={(e) => { e.preventDefault(); jump("specs"); }}>Delivery &amp; Installation</a></li>
              </ul>
            </div>
            <div>
              <h5>Support</h5>
              <ul>
                <li><a href="#faq" onClick={(e) => { e.preventDefault(); jump("faq"); }}>Contact us</a></li>
                <li><a href="#faq" onClick={(e) => { e.preventDefault(); jump("faq"); }}>Product help</a></li>
                <li><a href="#faq" onClick={(e) => { e.preventDefault(); jump("faq"); }}>Warranty</a></li>
                <li><a href="#faq" onClick={(e) => { e.preventDefault(); jump("faq"); }}>Manuals &amp; downloads</a></li>
              </ul>
            </div>
            <div>
              <h5>About</h5>
              <ul>
                <li><a href="#reviews" onClick={(e) => { e.preventDefault(); jump("reviews"); }}>Company info</a></li>
                <li><a href="#reviews" onClick={(e) => { e.preventDefault(); jump("reviews"); }}>Newsroom</a></li>
                <li><a href="#reviews" onClick={(e) => { e.preventDefault(); jump("reviews"); }}>Careers</a></li>
                <li><a href="#reviews" onClick={(e) => { e.preventDefault(); jump("reviews"); }}>Sustainability</a></li>
              </ul>
            </div>
          </div>
          <div className={s.footLegal}>
            <span>Design study inspired by samsung.com — not affiliated with Samsung Electronics.</span>
            <span>United Kingdom / English</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
