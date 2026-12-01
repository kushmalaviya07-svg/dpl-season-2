"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

/**
 * Cinematic opening intro for DPL Season 2.
 * Gold sweep → logo reveal → "SEASON 2" → fades out after ~3.2s.
 * Skippable via tap/click/keypress. Persists per session via sessionStorage.
 */
export default function Intro({ logoUrl }: { logoUrl: string }) {
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem("dpl2_intro_done")) {
      setDone(true);
      return;
    }
    const t = setTimeout(() => finish(), 3200);
    return () => clearTimeout(t);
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
  }, [done]);

  if (done) return null;

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#030305]"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.02 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      onClick={finish}
    >
      {/* Electric orange corner glow */}
      <div className="absolute top-0 right-0 w-80 h-80 blur-[120px] rounded-full bg-orange-500/[0.12]" />
      <div className="absolute bottom-0 left-0 w-80 h-80 blur-[120px] rounded-full bg-amber-500/[0.10]" />

      {/* Vertical gold sweep line */}
      <motion.div
        className="absolute left-1/2 top-[20%] bottom-[20%] w-[2px] bg-gradient-to-b from-transparent via-amber-300/70 to-transparent"
        initial={{ scaleY: 0 }}
        animate={{ scaleY: 1 }}
        transition={{ duration: 0.7, delay: 0.2, ease: "easeOut" }}
      />

      {/* Logo + title */}
      <div className="relative flex flex-col items-center z-10">
        <div className="relative mb-4">
          <div className="absolute inset-0 -z-10 rounded-full bg-amber-400/20 blur-[30px]" />
          <img
            src={logoUrl}
            alt="DPL Season 2"
            width={130}
            height={130}
            className="h-28 w-28 rounded-full object-cover ring-2 ring-amber-400/60 shadow-[0_0_50px_rgba(232,185,58,0.4)]"
          />
          {/* Slow rotating accent ring */}
          <motion.div
            className="absolute -inset-2.5 rounded-full border border-amber-400/35 animate-spin"
          />
        </div>

        <motion.h2
          className="font-display text-[5rem] font-black leading-none tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-white to-amber-300 sm:text-[6rem]"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
        >
          DPL
        </motion.h2>

        <motion.h2
          className="font-display text-[3rem] font-bold tracking-widest text-white/60 sm:text-[4rem] uppercase"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.85 }}
        >
          SEASON 2
        </motion.h2>

        <motion.div
          className="mt-5 h-[1px] w-40 bg-gradient-to-r from-transparent via-amber-400 to-transparent opacity-60"
          initial={{ opacity: 0, scaleX: 0 }}
          animate={{ opacity: 1, scaleX: 1 }}
          transition={{ duration: 0.5, delay: 1.2 }}
        />

        <motion.p
          className="mt-6 text-xs tracking-[0.45em] text-amber-200/70 uppercase"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 0.5, 1] }}
          transition={{ duration: 1.6, delay: 1.5 }}
        >
          TAP TO ENTER
        </motion.p>
      </div>
    </motion.div>
  );
}
