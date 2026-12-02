"use client";

import { motion } from "framer-motion";
import { ChevronDown, Trophy, CalendarDays, Users } from "lucide-react";

interface Props {
  logoUrl: string;
  registrationOpen: boolean | null;
  onRegisterClick: () => void;
}

export default function Hero({ logoUrl, registrationOpen, onRegisterClick }: Props) {
  return (
    <section id="hero" className="relative z-10 flex min-h-[100svh] flex-col items-center justify-center px-4 pt-16 text-center">
      {/* Stadium floodlight cones */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="floodlight -left-40 -top-40 bg-[radial-gradient(circle,rgba(255,241,196,0.14),transparent_60%)]" />
        <div className="floodlight -right-40 -top-40 bg-[radial-gradient(circle,rgba(125,211,252,0.12),transparent_60%)]" />
        {/* stadium arch silhouette */}
        <div className="absolute inset-x-0 top-0 h-64 bg-[radial-gradient(ellipse_60%_100%_at_50%_0%,rgba(255,255,255,0.05),transparent)]" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
        className="relative"
      >
        <div className="animate-float-slow relative mx-auto">
          <div className="absolute inset-0 -z-10 rounded-full bg-gold-500/20 blur-3xl" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={logoUrl}
            alt="DPL Season 2 Logo"
            width={168}
            height={168}
            className="h-32 w-32 rounded-full object-cover shadow-[0_0_70px_rgba(232,185,58,0.35)] ring-2 ring-gold-500/50 sm:h-40 sm:w-40"
          />
          <div className="absolute -inset-3 -z-10 animate-spin-slow rounded-full border border-dashed border-gold-500/25" />
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 34 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="mt-10"
      >
        <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-gold-500/30 bg-gold-500/[0.07] px-4 py-1.5 text-[11px] font-semibold tracking-[0.35em] text-gold-400">
          <Trophy size={13} /> DEVJINAGAR PREMIER LEAGUE
        </p>
        <h1 className="font-display text-6xl font-bold leading-[0.95] tracking-wide sm:text-8xl lg:text-9xl">
          <span className="text-gold-gradient">DPL</span>
          <span className="ml-4 text-white/90">SEASON</span>
          <span className="text-electric-glow"> 2</span>
        </h1>
        <div className="shimmer-line mx-auto mt-6 w-64 sm:w-96" />
        <p className="mt-6 font-display text-base tracking-[0.45em] text-white/70 sm:text-xl">
          &ldquo;THE BATTLE FOR GLORY BEGINS&rdquo;
        </p>
      </motion.div>

      {/* Status + CTA */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, delay: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="mt-12 flex flex-col items-center gap-5"
      >
        <p className="flex items-center gap-2 text-sm tracking-[0.25em] text-white/60">
          <CalendarDays size={15} className="text-electric-400" />
          PLAYER REGISTRATION — SEASON 2
        </p>

        {registrationOpen !== null && (
          <span
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-semibold tracking-widest ${
              registrationOpen
                ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-300"
                : "border-red-400/40 bg-red-400/10 text-red-300"
            }`}
          >
            <span className={`h-2 w-2 rounded-full ${registrationOpen ? "animate-pulse bg-emerald-400" : "bg-red-400"}`} />
            {registrationOpen ? "REGISTRATION OPEN" : "REGISTRATION CLOSED"}
          </span>
        )}

        <motion.button
          onClick={onRegisterClick}
          disabled={registrationOpen === false}
          whileHover={registrationOpen !== false ? { scale: 1.045 } : undefined}
          whileTap={registrationOpen !== false ? { scale: 0.97 } : undefined}
          className={`btn-gold border-animated px-10 py-4 font-display text-lg tracking-[0.2em] sm:px-14 sm:text-xl ${
            registrationOpen === false ? "grayscale" : "animate-pulse-glow"
          }`}
        >
          {registrationOpen === false ? "REGISTRATION CLOSED" : "REGISTER AS A PLAYER"}
          <Users size={20} />
        </motion.button>

        <p className="text-xs text-white/40">
          Organized by <span className="text-gold-400">Devadhiraj Yuva Mandal</span>
        </p>
      </motion.div>

      <motion.button
        onClick={onRegisterClick}
        aria-label="Scroll to registration"
        className="absolute bottom-6 text-white/40 transition hover:text-gold-400"
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
      >
        <ChevronDown size={30} />
      </motion.button>
    </section>
  );
}
