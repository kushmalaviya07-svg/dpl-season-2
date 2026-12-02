"use client";

import { useEffect, useRef } from "react";

/**
 * Atmospheric background: floodlight beams, drifting smoke, floating
 * golden particles and an animated 3D-style cricket ball.
 * Rendered on a single <canvas> — lightweight, pauses when tab hidden,
 * reduces particle count on small screens.
 */
export default function Atmosphere() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let running = true;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let W = (canvas.width = window.innerWidth);
    let H = (canvas.height = window.innerHeight);
    const isMobile = W < 640;
    const PARTICLES = reduced ? 0 : isMobile ? 34 : 70;

    interface P { x: number; y: number; r: number; vx: number; vy: number; a: number; gold: boolean }
    const particles: P[] = Array.from({ length: PARTICLES }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: 0.6 + Math.random() * 2.2,
      vx: (Math.random() - 0.5) * 0.22,
      vy: -0.12 - Math.random() * 0.3,
      a: 0.12 + Math.random() * 0.5,
      gold: Math.random() > 0.4,
    }));

    // Cricket ball
    const ball = {
      x: W * 0.82,
      y: H * 0.3,
      r: isMobile ? 26 : 44,
      t: 0,
    };

    let smokeT = 0;

    function draw() {
      if (!ctx || !running) return;
      const now = performance.now();
      ctx.clearRect(0, 0, W, H);

      // ---- Floodlight beams (top corners) ----
      const beam = (x0: number, tilt: number, alpha: number, color: string) => {
        const g = ctx.createLinearGradient(x0, 0, x0 + tilt, H * 0.9);
        g.addColorStop(0, color.replace("A", String(alpha)));
        g.addColorStop(1, color.replace("A", "0"));
        ctx.beginPath();
        ctx.moveTo(x0 - 90, -20);
        ctx.lineTo(x0 + 90, -20);
        ctx.lineTo(x0 + tilt + 230, H * 0.95);
        ctx.lineTo(x0 + tilt - 230, H * 0.95);
        ctx.closePath();
        ctx.fillStyle = g;
        ctx.fill();
      };
      const sway = Math.sin(now / 4200) * 40;
      beam(W * 0.12 + sway, W * 0.16, 0.05, "rgba(255,241,196,A)");
      beam(W * 0.88 + sway, -W * 0.16, 0.04, "rgba(125,211,252,A)");

      // ---- Drifting smoke ----
      smokeT += 0.0016;
      for (let i = 0; i < (isMobile ? 2 : 4); i++) {
        const sx = ((Math.sin(smokeT + i * 1.7) + 1) / 2) * W;
        const sy = H * (0.55 + i * 0.11);
        const sr = 200 + i * 70;
        const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, sr);
        g.addColorStop(0, "rgba(148,163,184,0.028)");
        g.addColorStop(1, "rgba(148,163,184,0)");
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fillStyle = g;
        ctx.fill();
      }

      // ---- Particles ----
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -10) { p.y = H + 10; p.x = Math.random() * W; }
        if (p.x < -10) p.x = W + 10;
        if (p.x > W + 10) p.x = -10;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.gold
          ? `rgba(232,185,58,${p.a})`
          : `rgba(125,211,252,${p.a})`;
        ctx.shadowColor = p.gold ? "rgba(232,185,58,0.8)" : "rgba(56,189,248,0.8)";
        ctx.shadowBlur = 6;
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // ---- 3D-style cricket ball ----
      ball.t += 0.012;
      ball.x = W * 0.82 + Math.cos(ball.t) * 26;
      ball.y = H * 0.28 + Math.sin(ball.t * 1.3) * 22;
      const bx = ball.x, by = ball.y, br = ball.r;
      const spin = ball.t * 0.9;

      // glow
      const glow = ctx.createRadialGradient(bx, by, br * 0.4, bx, by, br * 2.6);
      glow.addColorStop(0, "rgba(232,120,58,0.16)");
      glow.addColorStop(1, "rgba(232,120,58,0)");
      ctx.beginPath(); ctx.arc(bx, by, br * 2.6, 0, Math.PI * 2); ctx.fillStyle = glow; ctx.fill();

      // body
      const body = ctx.createRadialGradient(bx - br * 0.35, by - br * 0.4, br * 0.15, bx, by, br);
      body.addColorStop(0, "#ff7a59");
      body.addColorStop(0.45, "#d94f2b");
      body.addColorStop(1, "#7a2412");
      ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fillStyle = body; ctx.fill();

      // seam
      ctx.save();
      ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.clip();
      ctx.strokeStyle = "rgba(255,235,210,0.85)";
      ctx.lineWidth = br * 0.07;
      for (let i = 0; i < 2; i++) {
        ctx.beginPath();
        ctx.ellipse(
          bx, by, br * 0.92, br * 0.28,
          spin + i * Math.PI, 0, Math.PI * 2
        );
        ctx.stroke();
      }
      // stitch dashes
      ctx.setLineDash([br * 0.06, br * 0.1]);
      ctx.lineWidth = br * 0.05;
      ctx.strokeStyle = "rgba(120,60,30,0.9)";
      for (let i = 0; i < 2; i++) {
        ctx.beginPath();
        ctx.ellipse(bx, by, br * 0.92, br * 0.28, spin + i * Math.PI, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      // specular highlight
      const hi = ctx.createRadialGradient(bx - br * 0.35, by - br * 0.42, 0, bx - br * 0.35, by - br * 0.42, br * 0.5);
      hi.addColorStop(0, "rgba(255,255,255,0.55)");
      hi.addColorStop(1, "rgba(255,255,255,0)");
      ctx.beginPath(); ctx.arc(bx - br * 0.35, by - br * 0.42, br * 0.5, 0, Math.PI * 2);
      ctx.fillStyle = hi; ctx.fill();

      raf = requestAnimationFrame(draw);
    }

    function onResize() {
      W = canvas!.width = window.innerWidth;
      H = canvas!.height = window.innerHeight;
    }
    function onVisibility() {
      running = !document.hidden;
      if (running) raf = requestAnimationFrame(draw);
      else cancelAnimationFrame(raf);
    }

    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 opacity-90"
    />
  );
}
