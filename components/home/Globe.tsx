"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useRhythm } from "../motion/RhythmContext";

export interface GlobeCity {
  name: string;
  slug: string;
  lat: number;
  lon: number;
  status: "now-showing" | "in-production" | "coming-soon";
}

interface Dot {
  lat: number;
  lon: number;
}

interface Placed {
  city: GlobeCity;
  x: number;
  y: number;
}

/** Must match --signal in atlas.css (canvas needs an rgb triplet). */
const SIGNAL = "228,87,46";

function project(lat: number, lon: number, rotation: number, radius: number) {
  const la = (lat * Math.PI) / 180;
  const lo = ((lon + rotation) * Math.PI) / 180;
  const x = Math.cos(la) * Math.sin(lo);
  const y = Math.sin(la);
  const z = Math.cos(la) * Math.cos(lo);
  return { x: x * radius, y: -y * radius, z };
}

/** Deterministic even spread of points over the sphere (Fibonacci lattice). */
function sphereDots(count: number): Dot[] {
  const pts: Dot[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = count === 1 ? 0 : 1 - (i / (count - 1)) * 2;
    const lat = (Math.asin(Math.max(-1, Math.min(1, y))) * 180) / Math.PI;
    const lon = (((golden * i * 180) / Math.PI) % 360) - 180;
    pts.push({ lat, lon });
  }
  return pts;
}

function draw(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  dpr: number,
  dots: Dot[],
  cities: GlobeCity[],
  rotation: number,
  now: number
): Placed[] {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  const radius = Math.min(w, h) / 2 - 16;
  const cx = w / 2;
  const cy = h / 2;
  if (radius <= 0) return [];

  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(242,240,233,0.28)";
  ctx.lineWidth = 1;
  ctx.stroke();

  for (const d of dots) {
    const p = project(d.lat, d.lon, rotation, radius);
    if (p.z <= 0.02) continue;
    const alpha = 0.05 + 0.45 * p.z * p.z;
    ctx.fillStyle = `rgba(242,240,233,${alpha.toFixed(3)})`;
    const s = p.z > 0.85 ? 2.2 : 1.5;
    ctx.fillRect(cx + p.x - s / 2, cy + p.y - s / 2, s, s);
  }

  const placed: Placed[] = [];
  for (const city of cities) {
    const p = project(city.lat, city.lon, rotation, radius);
    if (p.z <= 0) continue;
    const x = cx + p.x;
    const y = cy + p.y;
    placed.push({ city, x, y });
    if (city.status === "now-showing") {
      const t = (now / 1600) % 1;
      ctx.beginPath();
      ctx.arc(x, y, 5 + t * 13, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${SIGNAL},${((1 - t) * 0.55).toFixed(3)})`;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = `rgb(${SIGNAL})`;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, y, 1.7, 0, Math.PI * 2);
      ctx.fillStyle = "#f2f0e9";
      ctx.fill();
      if (p.z > 0.25) {
        ctx.font = "600 11px 'DM Sans', Arial, sans-serif";
        ctx.fillStyle = "rgba(242,240,233,0.92)";
        ctx.fillText(city.name.toUpperCase(), x + 13, y + 4);
      }
    } else if (city.status === "in-production") {
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(242,240,233,0.85)";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(x, y, 2, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(242,240,233,0.4)";
      ctx.fill();
    }
  }
  return placed;
}

/**
 * The one real-time moment on the page: a dotted orthographic globe.
 * Rotates until reduced motion, offscreen, or calm rhythm freezes it.
 * Cities are hoverable/clickable; the side list keeps it keyboard-safe.
 */
export function Globe({ cities }: { cities: GlobeCity[] }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const placedRef = useRef<Placed[]>([]);
  const rotationRef = useRef(-20);
  const { reduced } = useRhythm();
  const router = useRouter();
  const [hover, setHover] = useState<GlobeCity | null>(null);
  const [tip, setTip] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dots = sphereDots(650);
    let raf = 0;
    let visible = true;
    let w = 0;
    let h = 0;
    let dpr = 1;

    const render = (now: number) => {
      placedRef.current = draw(ctx, w, h, dpr, dots, cities, rotationRef.current, now);
    };
    const resize = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = wrap.clientWidth;
      h = wrap.clientHeight;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      render(0);
    };
    resize();
    window.addEventListener("resize", resize);
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(wrap);

    if (!reduced) {
      let last = performance.now();
      const frame = (now: number) => {
        const dt = Math.min(60, now - last);
        last = now;
        if (visible) {
          rotationRef.current = (rotationRef.current + dt * 0.006) % 360;
          render(now);
        }
        raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
    }
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      io.disconnect();
    };
  }, [cities, reduced]);

  const nearest = (x: number, y: number, radius: number): GlobeCity | null => {
    let best: GlobeCity | null = null;
    let bestDist = radius;
    for (const p of placedRef.current) {
      const d = Math.hypot(p.x - x, p.y - y);
      if (d <= bestDist) {
        bestDist = d;
        best = p.city;
      }
    }
    return best;
  };

  return (
    <div className="globe-wrap" ref={wrapRef}>
      <canvas
        ref={canvasRef}
        className={hover ? "globe-canvas pointed" : "globe-canvas"}
        role="img"
        aria-label={`Atlas globe showing ${cities.map((c) => c.name).join(", ")}`}
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;
          setHover(nearest(x, y, 30));
          setTip({ x, y });
        }}
        onMouseLeave={() => setHover(null)}
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const found = nearest(e.clientX - rect.left, e.clientY - rect.top, 44);
          if (found) router.push(`/cities/${found.slug}`);
        }}
      />
      {hover ? (
        <p className="globe-tip" style={{ left: tip.x + 14, top: tip.y - 10 }}>
          {hover.name} — {hover.status.replace("-", " ")}
        </p>
      ) : null}
    </div>
  );
}
