import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  random,
  spring,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { brand } from "./brand";
import { Sparkler } from "./Sparkler";
import {
  BODY,
  DISPLAY,
  Flash,
  Soundtrack,
  clamp,
  shake,
  useLayout,
} from "./common";

/*
 * PRSKAVKY – „Bylas letos hodná?“ (vánoční soutěž pro předplatitelky, HeroHero)
 * Vizuál podle banneru: růžové pozadí, velký růžový nadpis, ručně psaný podtitul,
 * duhový proužek dole, holky vyříznuté z fotky.
 *
 * Časování (30 fps, 15 s = 450 snímků), hudba 120 BPM → doba = 15 snímků
 *   A   0– 84  nadpis „BYLAS LETOS HODNÁ?“ + papírový seznam hodných, holky vyjedou zespodu
 *   B  84–150  „Nám je to úplně jedno!“, seznam shoří prskavkou
 *   C 150–195  „Výhry rozdáváme i těm zlobivým.“
 *   D 195–300  padají dárky (Živina, Alensa, OC Zličín, kurz Pohlreicha)
 *   E 300–380  „Staň se Prskavkou a nech se odměnit.“ + HeroHero 239 Kč/měs.
 *   F 380–450  packshot: logo, „Jdu si pro dárek“, herohero.co/prskavky, termín
 */
export const HODNA_DURATION = 450;

const H = brand.hodna;
const P = H.colors;
const SCRIPT = "'Kaushan Script', cursive";
const COND = "'Barlow Condensed', 'Inter', sans-serif";

const pop = (frame: number, at: number, damping = 11, stiffness = 170) =>
  spring({ frame: frame - at, fps: 30, config: { damping, stiffness } });

/* ---------- duhový proužek dole (jako na banneru) ---------- */
const RainbowStrip: React.FC = () => {
  const { u } = useLayout();
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        height: 30 * u,
        display: "flex",
      }}
    >
      {H.strip.map((c, i) => {
        const p = pop(frame, 2 + i * 2, 14, 160);
        return (
          <div
            key={i}
            style={{
              flex: 1,
              background: c,
              transform: `scaleY(${p})`,
              transformOrigin: "50% 100%",
            }}
          />
        );
      })}
    </div>
  );
};

/* ---------- holky (vyříznuté z fotky) ---------- */
const Girls: React.FC = () => {
  const frame = useCurrentFrame();
  const { u, vertical, width, height } = useLayout();
  const enter = pop(frame, 54, 13, 120);
  const ratio = H.cutoutSize.h / H.cutoutSize.w;
  // fotka je useknutá zleva (sako) i zprava (zrzka) → na výšku přes celou šířku,
  // na šířku přiražené k pravému okraji a levá hrana rozmazaná do pozadí
  const bleed = 16 * u;
  const w = vertical ? width + 2 * bleed : 860 * u;
  const h = w * ratio;
  // během dárků v D se na výšku trochu stáhnou dolů, ať je místo
  const down = vertical
    ? interpolate(
        frame,
        [190, 210, 296, 312, 378, 392],
        [0, 230, 230, 60, 60, 330],
        clamp,
      ) * u
    : 0;
  const breathe = 1.012 + 0.012 * Math.sin(frame / 9); // nikdy pod 1 → okraje neodjedou
  // „pohled“ při pointě – krátké nakročení k divákovi
  const lean = spring({
    frame: frame - 82,
    fps: 30,
    config: { damping: 7, stiffness: 220 },
  });
  const leanK = frame >= 82 ? Math.sin(Math.min(1, lean) * Math.PI) * 0.06 : 0;
  const left = vertical ? -bleed : width - w + bleed;
  const top =
    height - h + (1 - enter) * h * 1.05 + down + (vertical ? 210 : 30) * u;
  return (
    <div
      style={{
        position: "absolute",
        left,
        top,
        width: w,
        height: h,
        transform: `scale(${breathe + leanK}) ${shake(frame, 82, u, "lean")}`,
        transformOrigin: vertical ? "50% 30%" : "100% 30%",
        filter: `drop-shadow(0 ${10 * u}px ${30 * u}px rgba(120,6,66,.28))`,
      }}
    >
      <Img
        src={staticFile(H.cutout)}
        style={{
          width: "100%",
          height: "100%",
          ...(vertical
            ? {}
            : {
                maskImage: "linear-gradient(90deg, transparent 0%, #000 9%)",
                WebkitMaskImage:
                  "linear-gradient(90deg, transparent 0%, #000 9%)",
              }),
        }}
      />
    </div>
  );
};

/* ---------- malé logo nahoře (jako na banneru) ---------- */
const SmallLogo: React.FC = () => {
  const frame = useCurrentFrame();
  const { u, vertical } = useLayout();
  const o = interpolate(frame, [4, 14, 372, 380], [0, 1, 1, 0], clamp);
  const w = 230 * u;
  return (
    <Img
      src={staticFile(brand.logo as string)}
      style={{
        position: "absolute",
        width: w,
        height: (w * brand.logoSize.h) / brand.logoSize.w,
        left: vertical ? 70 * u : 80 * u,
        top: vertical ? 70 * u : 56 * u,
        opacity: o,
      }}
    />
  );
};

/* ---------- A: nadpis ---------- */
const Headline: React.FC = () => {
  const frame = useCurrentFrame();
  const { u, vertical } = useLayout();
  const size = (vertical ? 178 : 158) * u;
  const out = interpolate(frame, [140, 152], [0, 1], clamp);
  const words: [string, number][] = [
    ["BYLAS", 2],
    ["LETOS", 9],
    ["HODNÁ?", 16],
  ];
  return (
    <div
      style={{
        position: "absolute",
        left: vertical ? 70 * u : 80 * u,
        top: vertical ? 190 * u : 150 * u,
        fontFamily: DISPLAY,
        fontSize: size,
        lineHeight: 0.98,
        color: P.hot,
        transform: `translateY(${-out * 700 * u}px) rotate(-3deg)`,
        opacity: 1 - out,
      }}
    >
      {[0, 1].map((line) => (
        <div key={line} style={{ display: "flex", gap: size * 0.22 }}>
          {words
            .filter((_, i) => (line === 0 ? i < 2 : i === 2))
            .map(([w, at]) => {
              const p = pop(frame, at, 9, 220);
              return (
                <span
                  key={w}
                  style={{
                    display: "inline-block",
                    transform: `scale(${p}) translateY(${(1 - p) * 40 * u}px)`,
                    opacity: Math.min(1, p * 2),
                  }}
                >
                  {w}
                </span>
              );
            })}
        </div>
      ))}
    </div>
  );
};

/* ---------- A–B: papírový seznam hodných, který shoří ---------- */
const BURN_START = 58;
const BURN_END = 84;
const NiceList: React.FC = () => {
  const frame = useCurrentFrame();
  const { u, vertical } = useLayout();
  const w = (vertical ? 640 : 600) * u;
  const hgt = 400 * u;
  const drop = pop(frame, 20, 12, 150);
  const burn = interpolate(frame, [BURN_START, BURN_END], [0, 1], clamp);
  if (frame > BURN_END + 2) return null;
  const items: { t: string; at: number; ok: boolean }[] = H.copy.list.map(
    (t, i) => ({ t, at: 30 + i * 9, ok: i < H.copy.list.length - 1 }),
  );
  const left = vertical ? 220 * u : 140 * u;
  const top = vertical ? 590 * u : 530 * u;
  const burnLineY = hgt * (1 - burn); // hoří zespodu nahoru
  return (
    <div
      style={{
        position: "absolute",
        left,
        top,
        width: w,
        height: hgt,
        transform: `translateY(${(1 - drop) * -900 * u}px) rotate(${4 - 2 * drop}deg)`,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "#FFFDF8",
          boxShadow: `0 ${16 * u}px ${40 * u}px rgba(120,6,66,.3)`,
          padding: `${26 * u}px ${36 * u}px`,
          clipPath: `inset(0 0 ${burn * 100}% 0)`,
          backgroundImage: `repeating-linear-gradient(transparent 0 ${78 * u}px, #F6C9DF ${78 * u}px ${80 * u}px)`,
          backgroundPosition: `0 ${36 * u}px`,
        }}
      >
        <div
          style={{
            fontFamily: DISPLAY,
            fontSize: 58 * u,
            color: P.plum,
            letterSpacing: 2 * u,
            marginBottom: 8 * u,
          }}
        >
          {H.copy.listTitle}
        </div>
        {items.map((it) => {
          const p = interpolate(frame, [it.at, it.at + 6], [0, 1], clamp);
          return (
            <div
              key={it.t}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 22 * u,
                height: 80 * u,
                fontFamily: SCRIPT,
                fontSize: 50 * u,
                color: P.ink,
              }}
            >
              <div
                style={{
                  width: 50 * u,
                  height: 50 * u,
                  border: `${5 * u}px solid ${P.plum}`,
                  borderRadius: 8 * u,
                  position: "relative",
                  flexShrink: 0,
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    left: "50%",
                    top: "40%",
                    fontFamily: BODY,
                    fontWeight: 800,
                    fontSize: 64 * u,
                    lineHeight: 1,
                    color: it.ok ? P.green : P.red,
                    transform: `translate(-50%,-50%) scale(${p * (frame < it.at + 9 ? 1.3 : 1)})`,
                    opacity: p,
                  }}
                >
                  {it.ok ? "✓" : "✗"}
                </div>
              </div>
              <span
                style={{
                  clipPath: `inset(0 ${(1 - interpolate(frame, [it.at - 6, it.at], [0, 1], clamp)) * 100}% 0 0)`,
                  textDecoration: !it.ok && p > 0.5 ? "line-through" : "none",
                  textDecorationColor: P.red,
                }}
              >
                {it.t}
              </span>
            </div>
          );
        })}
      </div>
      {/* žhavý okraj a prskavka na linii hoření */}
      {frame >= BURN_START - 6 ? (
        <>
          <div
            style={{
              position: "absolute",
              left: -10 * u,
              right: -10 * u,
              top: burnLineY - 14 * u,
              height: 20 * u,
              background:
                "linear-gradient(180deg, rgba(255,226,122,0) 0%, #FFB23F 45%, #3a1a10 80%, rgba(0,0,0,0) 100%)",
              filter: `blur(${3 * u}px)`,
              opacity: burn > 0 && burn < 1 ? 1 : 0,
            }}
          />
          <div
            style={{
              position: "absolute",
              left: interpolate(
                frame,
                [BURN_START, BURN_END],
                [w * 0.15, w * 0.85],
                clamp,
              ),
              top: burnLineY,
              transform: "translate(-50%,-50%)",
            }}
          >
            <Sparkler
              size={380 * u}
              intensity={interpolate(
                frame,
                [BURN_START - 6, BURN_START, BURN_END, BURN_END + 2],
                [0.2, 1, 1, 0.3],
                clamp,
              )}
              seed="list"
              showStick={false}
            />
          </div>
        </>
      ) : null}
    </div>
  );
};

/* ---------- B: „Nám je to úplně jedno!“ ---------- */
const Shrug: React.FC = () => {
  const frame = useCurrentFrame();
  const { u, vertical } = useLayout();
  const reveal = interpolate(frame, [86, 100], [0, 1], clamp);
  const out = interpolate(frame, [140, 152], [0, 1], clamp);
  return (
    <div
      style={{
        position: "absolute",
        left: vertical ? 90 * u : 110 * u,
        top: vertical ? 530 * u : 480 * u,
        fontFamily: SCRIPT,
        fontSize: (vertical ? 104 : 96) * u,
        lineHeight: vertical ? 1.05 : 1.2,
        color: P.plum,
        whiteSpace: "nowrap",
        transform: `rotate(-6deg) translateY(${-out * 700 * u}px)`,
        clipPath: `inset(-30% ${(1 - reveal) * 100}% -30% -5%)`,
        opacity: 1 - out,
        textShadow: `0 ${3 * u}px 0 rgba(255,255,255,.5)`,
      }}
    >
      {vertical ? (
        <>
          Nám je to
          <br />
          <span style={{ marginLeft: 120 * u }}>úplně jedno!</span>
        </>
      ) : (
        H.copy.shrug
      )}
    </div>
  );
};

/* ---------- C: „Výhry rozdáváme i těm zlobivým.“ ---------- */
const Naughty: React.FC = () => {
  const frame = useCurrentFrame(); // lokální (Sequence od 150)
  const { u, vertical } = useLayout();
  const a = pop(frame, 0, 10, 200);
  const b = pop(frame, 8, 10, 200);
  const out = interpolate(frame, [40, 48], [0, 1], clamp);
  const size = (vertical ? 100 : 100) * u;
  const devil = pop(frame, 18, 6, 260);
  return (
    <div
      style={{
        position: "absolute",
        left: vertical ? 70 * u : 90 * u,
        top: vertical ? 220 * u : 230 * u,
        transform: `translateX(${-out * 1400 * u}px)`,
      }}
    >
      <div
        style={{
          fontFamily: DISPLAY,
          fontSize: size,
          lineHeight: 1.02,
          color: P.hot,
          transform: `scale(${a})`,
          transformOrigin: "0 50%",
        }}
      >
        {H.copy.naughtyA}
      </div>
      <div
        style={{
          display: "inline-block",
          fontFamily: DISPLAY,
          fontSize: size,
          lineHeight: 1.1,
          color: "#fff",
          background: P.plum,
          padding: `0 ${26 * u}px ${8 * u}px`,
          marginTop: 10 * u,
          transform: `rotate(-3deg) scale(${b})`,
          transformOrigin: "0 50%",
          position: "relative",
        }}
      >
        {H.copy.naughtyB}
        <span
          style={{
            position: "absolute",
            right: -130 * u,
            top: -10 * u,
            fontSize: 110 * u,
            transform: `scale(${devil}) rotate(${12 * Math.sin(frame / 3)}deg)`,
          }}
        >
          😈
        </span>
      </div>
    </div>
  );
};

/* ---------- D: dárky ---------- */
const PRIZE_START = 195;
const PRIZE_GAP = 20;
const PrizeTag: React.FC<{
  i: number;
  name: string;
  quip: string;
  color: string;
}> = ({ i, name, quip, color }) => {
  const frame = useCurrentFrame();
  const { u, vertical } = useLayout();
  const at = PRIZE_START + i * PRIZE_GAP;
  const p = pop(frame, at, 10, 150);
  const out = interpolate(frame, [292, 302], [0, 1], clamp);
  if (frame < at - 1) return null;
  const w = (vertical ? 470 : 430) * u;
  const col = i % 2;
  const row = Math.floor(i / 2);
  const x = vertical
    ? 50 * u + col * (w + 40 * u)
    : 70 * u + col * (w + 36 * u);
  const y = vertical ? 260 * u + row * 330 * u : 200 * u + row * 330 * u;
  const rot = (random(`r${i}`) - 0.5) * 10;
  const swing = Math.sin((frame - at) / 7) * 2 * Math.exp(-(frame - at) / 30);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        transform: `translateY(${(1 - p) * -900 * u - out * 1200 * u}px) rotate(${rot + swing}deg)`,
        background: "#FFFDF8",
        borderRadius: 18 * u,
        boxShadow: `0 ${16 * u}px ${36 * u}px rgba(120,6,66,.3)`,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          background: color,
          color: "#fff",
          fontFamily: DISPLAY,
          fontSize: 56 * u,
          lineHeight: 1,
          padding: `${16 * u}px ${24 * u}px ${18 * u}px ${92 * u}px`,
          position: "relative",
          whiteSpace: "nowrap",
        }}
      >
        <span
          style={{
            position: "absolute",
            left: 18 * u,
            top: 6 * u,
            fontSize: 60 * u,
          }}
        >
          🎁
        </span>
        {name}
      </div>
      <div
        style={{
          fontFamily: COND,
          fontStyle: "italic",
          fontWeight: 800,
          fontSize: 42 * u,
          lineHeight: 1.08,
          color: P.ink,
          padding: `${16 * u}px ${24 * u}px ${22 * u}px`,
          minHeight: 120 * u,
        }}
      >
        {quip}
      </div>
    </div>
  );
};

const Prizes: React.FC = () => (
  <>
    {H.prizes.map((pr, i) => (
      <PrizeTag key={pr.name} i={i} {...pr} />
    ))}
  </>
);

/* ---------- E: „Staň se Prskavkou a nech se odměnit.“ ---------- */
const Become: React.FC = () => {
  const frame = useCurrentFrame(); // lokální (Sequence od 300)
  const { u, vertical } = useLayout();
  const a = pop(frame, 2, 10, 200);
  const b = pop(frame, 10, 10, 200);
  const line = interpolate(frame, [20, 32], [0, 1], clamp);
  const c = pop(frame, 30, 12, 160);
  const out = interpolate(frame, [74, 80], [0, 1], clamp);
  const size = (vertical ? 116 : 100) * u;
  return (
    <div
      style={{
        position: "absolute",
        left: vertical ? 70 * u : 90 * u,
        top: vertical ? 210 * u : 190 * u,
        opacity: 1 - out,
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-start",
      }}
    >
      <div
        style={{
          fontFamily: DISPLAY,
          fontSize: size,
          lineHeight: 1.0,
          color: "#fff",
          transform: `scale(${a})`,
          transformOrigin: "0 50%",
        }}
      >
        STAŇ SE <span style={{ color: P.purple }}>PRSKAVKOU</span>
      </div>
      <div
        style={{
          fontFamily: DISPLAY,
          fontSize: size,
          lineHeight: 1.05,
          color: "#fff",
          transform: `scale(${b})`,
          transformOrigin: "0 50%",
          position: "relative",
          display: "inline-block",
        }}
      >
        A NECH SE <span style={{ color: P.purple }}>ODMĚNIT.</span>
        <svg
          style={{
            position: "absolute",
            right: 0,
            bottom: -18 * u,
            overflow: "visible",
          }}
          width={size * 4}
          height={30 * u}
          viewBox="0 0 400 30"
          preserveAspectRatio="none"
        >
          <path
            d="M4 18 C 90 6, 200 26, 396 10"
            fill="none"
            stroke={P.plum}
            strokeWidth={9}
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - line}
          />
        </svg>
      </div>
      <div
        style={{
          marginTop: 46 * u,
          display: "inline-block",
          background: "#fff",
          color: P.plum,
          fontFamily: COND,
          fontStyle: "italic",
          fontWeight: 800,
          fontSize: (vertical ? 50 : 46) * u,
          lineHeight: 1.1,
          padding: `${14 * u}px ${28 * u}px`,
          borderRadius: 14 * u,
          boxShadow: `0 ${12 * u}px ${30 * u}px rgba(120,6,66,.25)`,
          transform: `translateY(${(1 - c) * 60 * u}px) rotate(-1.5deg)`,
          opacity: c,
        }}
      >
        {H.copy.offerA}
        <br />
        <span style={{ color: P.hot }}>{H.copy.offerB}</span>
      </div>
    </div>
  );
};

/* ---------- F: packshot ---------- */
const FUSE_START = 6;
const FUSE_END = 34;
const Packshot: React.FC = () => {
  const frame = useCurrentFrame(); // lokální (Sequence od 380)
  const { u, vertical } = useLayout();
  const logoIn = pop(frame, 0, 11, 150);
  const ctaIn = pop(frame, 14, 12, 170);
  const urlIn = pop(frame, 22, 12, 170);
  const dateIn = pop(frame, 30, 12, 170);
  const pulse = 1 + 0.04 * Math.sin(frame / 3.5);
  const logoW = (vertical ? 860 : 800) * u;
  const k = logoW / brand.logoSize.w;
  const logoH = brand.logoSize.h * k;

  // jiskra po doutnáku loga
  const fuse = brand.logoFuse;
  const seg = fuse
    .slice(1)
    .map((p, i) => Math.hypot(p[0] - fuse[i][0], p[1] - fuse[i][1]));
  const total = seg.reduce((a, b) => a + b, 0);
  let d = interpolate(frame, [FUSE_START, FUSE_END], [0, 1], clamp) * total;
  let sx = fuse[0][0];
  let sy = fuse[0][1];
  for (let i = 0; i < seg.length; i++) {
    if (d <= seg[i]) {
      sx = fuse[i][0] + ((fuse[i + 1][0] - fuse[i][0]) * d) / seg[i];
      sy = fuse[i][1] + ((fuse[i + 1][1] - fuse[i][1]) * d) / seg[i];
      break;
    }
    d -= seg[i];
    sx = fuse[i + 1][0];
    sy = fuse[i + 1][1];
  }

  return (
    <div
      style={{
        position: "absolute",
        left: vertical ? 0 : 70 * u,
        right: vertical ? 0 : undefined,
        top: vertical ? 150 * u : 170 * u,
        width: vertical ? undefined : 960 * u,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 30 * u,
      }}
    >
      <div
        style={{
          position: "relative",
          width: logoW,
          height: logoH,
          opacity: logoIn,
          transform: `scale(${1.3 - 0.3 * logoIn})`,
          filter: `drop-shadow(0 ${6 * u}px ${16 * u}px rgba(120,6,66,.35))`,
        }}
      >
        <Img
          src={staticFile(brand.logo as string)}
          style={{ width: "100%", height: "100%" }}
        />
        {frame >= FUSE_START - 2 && frame <= FUSE_END + 3 ? (
          <div
            style={{
              position: "absolute",
              left: sx * k,
              top: sy * k,
              transform: "translate(-50%,-50%)",
            }}
          >
            <Sparkler
              size={280 * u}
              intensity={0.8}
              seed="hfuse"
              showStick={false}
            />
          </div>
        ) : null}
        {frame > FUSE_END && frame < FUSE_END + 14 ? (
          <div
            style={{
              position: "absolute",
              left: brand.logoSplash[0] * k,
              top: brand.logoSplash[1] * k,
              transform: "translate(-50%,-50%)",
              opacity: interpolate(
                frame,
                [FUSE_END, FUSE_END + 14],
                [1, 0],
                clamp,
              ),
            }}
          >
            <Sparkler
              size={400 * u}
              intensity={1}
              seed="hpop"
              showStick={false}
            />
          </div>
        ) : null}
      </div>
      <div
        style={{
          fontFamily: DISPLAY,
          fontSize: (vertical ? 84 : 76) * u,
          color: "#fff",
          background: P.plum,
          padding: `${10 * u}px ${54 * u}px ${16 * u}px`,
          borderRadius: 999,
          boxShadow: `0 ${14 * u}px ${30 * u}px rgba(120,6,66,.35)`,
          transform: `scale(${ctaIn * (frame > 40 ? pulse : 1)})`,
          whiteSpace: "nowrap",
        }}
      >
        {H.copy.cta} ▶
      </div>
      <div
        style={{
          fontFamily: COND,
          fontWeight: 800,
          fontStyle: "italic",
          fontSize: (vertical ? 64 : 56) * u,
          color: P.hot,
          background: "#fff",
          padding: `${4 * u}px ${24 * u}px`,
          transform: `translateY(${(1 - urlIn) * 40 * u}px) rotate(-1.5deg)`,
          opacity: urlIn,
        }}
      >
        {H.copy.url}
      </div>
      <div
        style={{
          fontFamily: SCRIPT,
          fontSize: (vertical ? 62 : 54) * u,
          color: P.plum,
          transform: `translateY(${(1 - dateIn) * 40 * u}px) rotate(-3deg)`,
          opacity: dateIn,
        }}
      >
        {H.copy.deadline}
      </div>
    </div>
  );
};

/* ---------- celé video ---------- */
export const Hodna: React.FC = () => {
  const frame = useCurrentFrame();
  const { u } = useLayout();
  return (
    <AbsoluteFill style={{ background: P.bg, overflow: "hidden" }}>
      {/* jemné jiskřičky v pozadí */}
      <AbsoluteFill style={{ opacity: 0.55 }}>
        {new Array(26).fill(0).map((_, i) => {
          const x = random(`sx${i}`) * 100;
          const y = random(`sy${i}`) * 100;
          const tw =
            0.5 + 0.5 * Math.sin(frame / (4 + random(`st${i}`) * 5) + i);
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: `${x}%`,
                top: `${y}%`,
                fontSize: (18 + random(`ss${i}`) * 26) * u,
                color: "#fff",
                opacity: tw,
                transform: "translate(-50%,-50%)",
              }}
            >
              ✦
            </div>
          );
        })}
      </AbsoluteFill>

      <RainbowStrip />
      <Girls />
      <SmallLogo />
      <Headline />
      <NiceList />
      <Shrug />
      <Sequence from={150} durationInFrames={50} layout="none">
        <Naughty />
      </Sequence>
      <Prizes />
      <Sequence from={300} durationInFrames={80} layout="none">
        <Become />
      </Sequence>
      <Sequence from={380} layout="none">
        <Packshot />
      </Sequence>

      <Flash at={84} strength={0.35} />
      <Flash at={150} strength={0.3} />
      <Flash at={380} strength={0.35} />

      <Soundtrack
        music={H.music.file}
        startSec={H.music.startSec}
        volume={H.music.volume}
        duration={HODNA_DURATION}
        sparks={[
          {
            from: BURN_START - 6,
            dur: BURN_END - BURN_START + 14,
            volume: 0.7,
            offsetSec: 1,
          },
          {
            from: 380 + FUSE_START - 2,
            dur: FUSE_END - FUSE_START + 12,
            volume: 0.6,
            offsetSec: 6,
          },
        ]}
      />
      <Audio
        src={staticFile(H.music.bells)}
        volume={(f) =>
          H.music.bellsVolume *
          interpolate(
            f,
            [0, 3, HODNA_DURATION - 20, HODNA_DURATION - 1],
            [0, 1, 1, 0],
            clamp,
          )
        }
      />
    </AbsoluteFill>
  );
};
