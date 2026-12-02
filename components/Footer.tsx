"use client";

import { Trophy, Lock } from "lucide-react";
import Link from "next/link";

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="relative z-10 border-t border-white/[0.07] bg-black/40">
      <div className="mx-auto max-w-6xl px-4 py-14 text-center">
        <div className="flex items-center justify-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logos/dpl-logo.jpg" alt="DPL" className="h-12 w-12 rounded-full ring-1 ring-gold-500/40" />
          <div className="text-left">
            <p className="font-display text-lg font-semibold tracking-[0.12em] text-gold-gradient">
              DPL — DEVJINAGAR PREMIER LEAGUE
            </p>
            <p className="font-display text-xs tracking-[0.5em] text-electric-300">SEASON 2</p>
          </div>
        </div>

        <div className="shimmer-line mx-auto mt-8 w-64" />

        <p className="mt-8 text-sm text-white/60">
          Sponsored and Managed By:{" "}
          <span className="font-semibold text-gold-400">DEVADHIRAJ YUVA MANDAL</span>
        </p>
        <p className="mt-3 text-xs leading-relaxed text-white/45">
          RUPLAI CREATION <span className="mx-1 text-gold-500/70">|</span> KORIAN CHEMICAL{" "}
          <span className="mx-1 text-gold-500/70">|</span> RASAYANO BOND WITH CHEMISTRY{" "}
          <span className="mx-1 text-gold-500/70">|</span> PM WARRIOR
        </p>

        <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-8">
          <Link href="/admin" className="inline-flex items-center gap-1.5 text-xs text-white/30 transition hover:text-gold-400">
            <Lock size={12} /> Admin Login
          </Link>
        </div>

        <p className="mt-8 text-[11px] tracking-wide text-white/25">
          © {year} Devjinagar Premier League · Devadhiraj Yuva Mandal. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
