import { useMemo } from "react";

const rnd = (a, b) => a + Math.random() * (b - a);
const COLORS = ["#c8102e", "#0f7b4a", "#f5c542", "#3aa0ff", "#ff7ab8"];

export function Lights() {
  const lights = useMemo(
    () => Array.from({ length: 14 }, (_, i) => ({ c: COLORS[i % COLORS.length], d: `${(i % 5) * 0.3}s` })), []);
  return (
    <div className="lights">
      {lights.map((l, i) => <i key={i} style={{ "--c": l.c, "--d": l.d }} />)}
    </div>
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
