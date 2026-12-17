import { useMemo } from "react";

const rnd = (a, b) => a + Math.random() * (b - a);
const COLORS = ["#c8102e", "#0f7b4a", "#f5c542", "#3aa0ff", "#ff7ab8"];

export function Lights() {
  const n = 12;
  return (
    <>
      <div className="top-fade" />
      <div className="lights">
        {Array.from({ length: n }, (_, i) => (
          <span key={i} style={{ "--c": COLORS[i % COLORS.length], "--d": `${(i % 5) * 0.3}s` }}><i /></span>
        ))}
      </div>
    </>
  );
}

export function Snow() {
  const flakes = useMemo(
    () => Array.from({ length: 28 }, () => ({
      left: `${rnd(0, 100)}%`, size: `${rnd(10, 22)}px`, dur: `${rnd(7, 15)}s`,
      delay: `-${rnd(0, 15)}s`, x: `${rnd(-60, 60)}px`, ch: Math.random() > 0.3 ? "❄" : "•",
    })), []);
  return (
    <div className="snow">
      {flakes.map((f, i) => (
        <span key={i} style={{ left: f.left, fontSize: f.size, animationDuration: f.dur, animationDelay: f.delay, "--x": f.x }}>{f.ch}</span>
      ))}
    </div>
  );
}

export function Confetti() {
  const pieces = useMemo(
    () => Array.from({ length: 70 }, (_, i) => ({
      left: `${rnd(0, 100)}%`, c: COLORS[i % COLORS.length], d: `${rnd(0, 1.2)}s`, x: `${rnd(-120, 120)}px`,
    })), []);
  return (
    <div className="confetti">
      {pieces.map((p, i) => <b key={i} style={{ left: p.left, "--c": p.c, "--d": p.d, "--x": p.x }} />)}
    </div>
  );
}

const TIERS = [[22, 52, 16], [38, 76, 24], [54, 100, 31], [72, 122, 38], [92, 142, 45], [112, 160, 52]];

// Rama con borde inferior en puntas caídas (como ramas de pino)
function tierPath(top, bot, hw) {
  const n = 5, pts = [];
  for (let k = 0; k <= n; k++) {
    const x = 50 + hw - (2 * hw * k) / n;
    pts.push(`L${x.toFixed(1)} ${bot + (k % 2 === 0 ? 4 : -2)}`);
    if (k < n) pts.push(`L${(x - hw / n).toFixed(1)} ${bot - 3}`);
  }
  return `M50 ${top} L${50 + hw} ${bot} ${pts.join(" ")} L${50 - hw} ${bot} Z`;
}

const quad = (p0, p1, p2, t) => (1 - t) * (1 - t) * p0 + 2 * (1 - t) * t * p1 + t * t * p2;
let treeUid = 0;

function Tree({ style, delay = 0, dim = false, shade = 0 }) {
  const id = useMemo(() => `g${treeUid++}`, []);
  const [light, dark] = [["#35c27c", "#0a5a35"], ["#2bb473", "#0b4f30"]][shade];
  const bulbs = [];
  const swags = TIERS.map(([top, bot, hw], i) => {
    if (i === 0) return null;
    const f = 0.7, yy = top + (bot - top) * f, xl = 50 - hw * f * 0.92, xr = 50 + hw * f * 0.92, cy = yy + (bot - top) * 0.34;
    [0.18, 0.5, 0.82].forEach((t, j) =>
      bulbs.push([quad(xl, 50, xr, t), quad(yy, cy, yy, t) + 1.5, COLORS[(i + j) % COLORS.length], bulbs.length]));
    return <path key={i} d={`M${xl} ${yy} Q50 ${cy} ${xr} ${yy}`} stroke="#f5c542" strokeWidth="1.3" fill="none" strokeLinecap="round" />;
  });
  return (
    <svg className={"tree" + (dim ? " dim" : "")} viewBox="0 0 100 180" style={style} aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" x2="1" y1="0" y2="0.2">
          <stop offset="0" stopColor={light} /><stop offset=".55" stopColor="#14884f" /><stop offset="1" stopColor={dark} />
        </linearGradient>
      </defs>
      <ellipse cx="50" cy="176" rx="36" ry="3.5" fill="rgba(0,0,0,.35)" />
      <rect x="44" y="160" width="12" height="16" rx="1.5" fill="#6b3f1d" />
      <rect x="44" y="160" width="4" height="16" rx="1" fill="#8a5a2b" />
      {[...TIERS].reverse().map(([top, bot, hw], ri) => (
        <path key={ri} d={tierPath(top, bot, hw)} fill={`url(#${id})`} stroke="rgba(0,40,20,.45)" strokeWidth=".7" strokeLinejoin="round" />
      ))}
      {!dim && TIERS.map(([top, bot, hw], i) => {
        const y = bot + 3;
        return [0.18, 0.5, 0.82].map((t, j) => (
          <ellipse key={`${i}${j}`} cx={50 - hw + 2 * hw * t} cy={y - (j === 1 ? 5 : 1)} rx="3.2" ry="1.6" fill="#f6faff" opacity=".92" />
        ));
      })}
      {!dim && swags}
      {!dim && bulbs.map(([x, y, c, i]) => (
        <circle key={i} cx={x} cy={y} r="2.7" fill={c}
          style={{ animation: `twinkle 1.5s ease-in-out ${(i * 0.23 + delay) % 2}s infinite`, filter: "drop-shadow(0 0 2.5px #fff)" }} />
      ))}
      {!dim && <circle cx="50" cy="15" r="11" fill="#f5c542" opacity=".25" className="star" />}
      {!dim && <polygon className="star" points="50,5 53,12.5 61,13 55,18.5 57,26.5 50,22 43,26.5 45,18.5 39,13 47,12.5" fill="#f5c542" stroke="#fff3b0" strokeWidth=".7" />}
    </svg>
  );
}

export function Forest() {
  return (
    <div className="forest">
      <Tree dim style={{ left: "16%", height: 92 }} />
      <Tree dim style={{ left: "30%", height: 74 }} />
      <Tree dim style={{ right: "26%", height: 86 }} />
      <Tree dim style={{ right: "12%", height: 70 }} />
      <Tree style={{ left: "-18px", height: 176 }} />
      <Tree shade={1} style={{ left: "50px", height: 124 }} delay={0.7} />
      <Tree shade={1} style={{ right: "-18px", height: 186 }} delay={0.3} />
      <Tree style={{ right: "54px", height: 116 }} delay={1.1} />
      <svg className="ground" viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 30 Q70 8 150 24 T300 20 T400 26 V60 H0Z" fill="#b9c8e2" />
        <path d="M0 40 Q60 22 130 36 T270 34 T400 38 V60 H0Z" fill="#e6eefb" />
        <path d="M0 50 Q90 38 200 48 T400 46 V60 H0Z" fill="#fff" />
      </svg>
    </div>
  );
}

export function TreeIcon() {
  return (
    <svg className="tree-icon" viewBox="0 0 100 130" aria-hidden="true">
      <rect x="43" y="108" width="14" height="16" rx="2" fill="#6b3f1d" />
      <polygon points="50,14 22,56 78,56" fill="#13905a" />
      <polygon points="50,34 14,84 86,84" fill="#0f7b4a" />
      <polygon points="50,58 6,112 94,112" fill="#0c6a3e" />
      <polygon className="star" points="50,0 54,10 65,10 56,17 60,28 50,21 40,28 44,17 35,10 46,10" fill="#f5c542" />
      <circle cx="40" cy="48" r="3.4" fill="#c8102e" /><circle cx="60" cy="72" r="3.4" fill="#f5c542" />
      <circle cx="34" cy="86" r="3.4" fill="#3aa0ff" /><circle cx="66" cy="100" r="3.4" fill="#ff7ab8" />
      <circle cx="48" cy="98" r="3.4" fill="#c8102e" />
    </svg>
  );
}

function SleighSVG() {
  return (
    <svg viewBox="0 0 220 70" width="170" aria-hidden="true">
      {/* reno */}
      <g fill="#8a5a2b">
        <ellipse cx="38" cy="38" rx="16" ry="8" />
        <rect x="26" y="42" width="3.5" height="16" rx="1.5" /><rect x="46" y="42" width="3.5" height="16" rx="1.5" />
        <rect x="46" y="22" width="5" height="18" rx="2.5" transform="rotate(25 48 30)" />
        <circle cx="58" cy="22" r="7.5" />
      </g>
      <circle cx="64" cy="22" r="3" fill="#e8334f"><animate attributeName="opacity" values="1;.3;1" dur="1s" repeatCount="indefinite" /></circle>
      <path d="M56 15 l-3 -9 M56 15 l4 -9 M53 9 l-5 -1 M60 9 l5 -2" stroke="#6b3f1d" strokeWidth="2" strokeLinecap="round" fill="none" />
      {/* tiro */}
      <path d="M72 38 H112" stroke="#f5c542" strokeWidth="2" />
      {/* trineo */}
      <path d="M108 30 h62 q10 0 8 10 l-4 12 h-66 z" fill="#c8102e" />
      <path d="M104 58 h78 q12 0 12 -8" stroke="#f5c542" strokeWidth="3.5" strokeLinecap="round" fill="none" />
      <path d="M112 52 v6 M150 52 v6" stroke="#f5c542" strokeWidth="3" />
      {/* Santa */}
      <rect x="130" y="16" width="22" height="24" rx="9" fill="#c8102e" />
      <circle cx="141" cy="14" r="7" fill="#ffd9b8" />
      <path d="M133 10 q8 -14 18 -2 z" fill="#c8102e" /><circle cx="151" cy="6" r="2.6" fill="#fff" />
      <path d="M134 15 q7 11 14 0 q-7 3 -14 0z" fill="#fff" />
      {/* sacos de regalos */}
      <rect x="160" y="22" width="16" height="16" rx="3" fill="#0f7b4a" /><path d="M168 22 v16 M160 30 h16" stroke="#f5c542" strokeWidth="2" />
    </svg>
  );
}

export function Sky() {
  const stars = useMemo(
    () => Array.from({ length: 24 }, () => ({ l: `${rnd(0, 100)}%`, t: `${rnd(4, 60)}%`, s: rnd(2, 4), d: `${rnd(0, 3)}s` })), []);
  return (
    <div className="sky">
      {stars.map((s, i) => <i key={i} style={{ left: s.l, top: s.t, width: s.s, height: s.s, animationDelay: s.d }} />)}
      <div className="moon" />
      <div className="sleigh"><SleighSVG /></div>
    </div>
  );
}

const BALLS = [["7%", "#c8102e", 16], ["26%", "#f5c542", 30], ["50%", "#0f7b4a", 14], ["73%", "#c8102e", 28], ["92%", "#3aa0ff", 18]];
export function Ornaments() {
  return (
    <div className="ornaments">
      {BALLS.map(([l, c, h], i) => (
        <span key={i} style={{ left: l, height: h, animationDelay: `${i * 0.4}s` }}>
          <b style={{ "--c": c }} />
        </span>
      ))}
    </div>
  );
}
