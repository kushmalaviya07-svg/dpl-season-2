"use client";

import { Lock, Trophy } from "lucide-react";
import Link from "next/link";

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="relative z-10 border-t border-amber-500/15 bg-black/60">
      {/* Gold top accent */}
      <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-amber-500/50 to-transparent" />

      <div className="mx-auto max-w-6xl px-4 py-16 text-center">
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logos/dpl-logo.jpg"
            alt="DPL"
            className="h-14 w-14 rounded-full ring-1 ring-amber-500/50"
          />
          <div className="text-center sm:text-left">
            <p className="font-display text-lg font-black tracking-tight text-amber-300">
              DPL — DEVJINAGAR PREMIER LEAGUE
            </p>
            <p className="font-display text-xs tracking-[0.5em] text-amber-300/60">
              SEASON 2
            </p>
          </div>
        </div>

        <div className="mx-auto mt-10 h-[1px] w-64 bg-gradient-to-r from-transparent via-amber-500/40 to-transparent" />

        <p className="mt-10 text-sm text-white/60">
          Sponsored and Managed By:{" "}
          <span className="font-semibold text-amber-300">DEVADHIRAJ YUVA MANDAL</span>
        </p>
        <p className="mt-4 text-xs leading-relaxed text-white/45">
          RUPLAI CREATION <span className="mx-1.5 text-amber-500/50">|</span> KORIAN
          CHEMICAL <span className="mx-1.5 text-amber-500/50">|</span> RASAYANO BOND
          WITH CHEMISTRY <span className="mx-1.5 text-amber-500/50">|</span> PM WARRIOR
        </p>

        <div className="mt-12">
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-xs text-white/30 transition hover:text-amber-400"
          >
            <Lock size={12} /> Admin Login
          </Link>
        </div>

        <p className="mt-10 text-[11px] tracking-wide text-white/25">
          © {year} Devjinagar Premier League · Devadhiraj Yuva Mandal. All rights
          reserved.
        </p>
      </div>
    </footer>
  );
}
