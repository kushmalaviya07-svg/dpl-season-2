"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

/**
 * Cinematic opening intro: floodlights sweep in, DPL logo reveals,
 * SEASON 2 punches in, then the whole thing lifts away.
 * Skippable by tap/click/keypress. Auto-plays once (~3.4s).
 */
export default function Intro({ logoUrl }: { logoUrl: string }) {
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem("dpl2_intro_done")) {
      setDone(true);
      return;
    }
    const t = setTimeout(() => finish(), 3800);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function finish() {
    sessionStorage.setItem("dpl2_intro_done", "1");
    setDone(true);
  }

  useEffect(() => {
    if (done) return;
    const skip = () => finish();
    window.addEventListener("keydown", skip, { once: true });
    return () => window.removeEventListener("keydown", skip);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);

  if (done) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-[#05060a]"
        exit={{ opacity: 0, scale: 1.06, filter: "blur(8px)" }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        onClick={finish}
      >
        {/* sweeping floodlights */}
        <motion.div
          className="absolute -top-1/4 left-[8%] h-[150%] w-[36vw] rotate-[18deg]"
          style={{ background: "linear-gradient(to bottom, rgba(255,255,255,0.09), transparent 65%)", filter: "blur(30px)" }}
          initial={{ opacity: 0, x: -120 }}
          animate={{ opacity: [0, 1, 0.7], x: 0 }}
          transition={{ duration: 1.6, ease: "easeOut" }}
        />
        <motion.div
          className="absolute -top-1/4 right-[8%] h-[150%] w-[36vw] -rotate-[18deg]"
          style={{ background: "linear-gradient(to bottom, rgba(120,190,255,0.08), transparent 65%)", filter: "blur(30px)" }}
          initial={{ opacity: 0, x: 120 }}
          animate={{ opacity: [0, 1, 0.7], x: 0 }}
          transition={{ duration: 1.6, delay: 0.25, ease: "easeOut" }}
        />

        {/* logo + titles */}
        <div className="relative flex flex-col items-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.4, rotate: -14, filter: "blur(14px)" }}
            animate={{ opacity: 1, scale: 1, rotate: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.9, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="relative"
          >
            <div className="absolute inset-0 -z-10 rounded-full bg-gold-500/25 blur-3xl" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={logoUrl}
              alt="DPL Season 2"
              className="h-36 w-36 rounded-full object-cover shadow-[0_0_60px_rgba(232,185,58,0.4)] ring-2 ring-gold-500/60 sm:h-48 sm:w-48"
            />
            {/* rotating ring */}
            <motion.div
              className="absolute -inset-4 rounded-full border-2 border-dashed border-gold-500/30"
              animate={{ rotate: 360 }}
              transition={{ duration: 12, ease: "linear", repeat: Infinity }}
            />
          </motion.div>

          <motion.h1
            className="mt-8 font-display text-5xl font-bold tracking-[0.12em] text-gold-gradient sm:text-7xl"
            initial={{ opacity: 0, y: 26, letterSpacing: "0.5em" }}
            animate={{ opacity: 1, y: 0, letterSpacing: "0.12em" }}
            transition={{ duration: 0.8, delay: 1.0, ease: [0.22, 1, 0.36, 1] }}
          >
            DPL SEASON 2
          </motion.h1>

          <motion.p
            className="mt-3 font-display text-sm tracking-[0.55em] text-electric-300/90 sm:text-base"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 1.55 }}
          >
            THE BATTLE FOR GLORY BEGINS
          </motion.p>

          <motion.div
            className="shimmer-line mt-8 w-56"
            initial={{ opacity: 0, scaleX: 0 }}
            animate={{ opacity: 1, scaleX: 1 }}
            transition={{ duration: 0.6, delay: 1.8 }}
          />

          <motion.p
            className="mt-6 text-[11px] tracking-[0.3em] text-white/35"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0.4, 1] }}
            transition={{ duration: 1.4, delay: 2.2 }}
          >
            TAP TO ENTER
          </motion.p>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
