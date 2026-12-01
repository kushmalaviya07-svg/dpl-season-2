"use client";

import { motion } from "framer-motion";
import { Trophy, CalendarDays, Users as UserGroup } from "lucide-react";

interface Props {
  registrationOpen: boolean | null;
  onRegisterClick: () => void;
}

export default function Hero({ registrationOpen, onRegisterClick }: Props) {
  return (
    <section
      id="hero"
      className="relative z-10 min-h-[100vh] flex flex-col items-center justify-center px-4 py-20 sm:px-12 text-center sm:text-left"
    >
      {/* Cinematic background glow layer */}
      <div className="absolute inset-0 z-1 bg-[#030305] overflow-hidden">
        <div className="absolute inset-0 bg-amber-50/8" />
        <div className="absolute top-[-10%] right-[-10%] w-[50vw] h-[50vw] blur-[140px] rounded-full bg-orange-500/[0.10]" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[50vw] h-[50vw] blur-[140px] rounded-full bg-amber-500/[0.08]" />
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col items-center justify-center gap-8 text-center"
        >
          {/* Hero Logo */}
          <div className="relative z-0 mb-4">
            <div className="absolute inset-0 -z-10 rounded-full bg-amber-500/20 blur-[80px]" />
            <img
              src="/logos/dpl-logo.jpg"
              alt="DPL Season 2"
              className="h-32 w-32 rounded-full object-cover shadow-[0_0_80px_rgba(232,185,58,0.45)] ring-2 ring-amber-500/50"
              loading="lazy"
            />
            <div className="absolute inset-0 -z-10 rounded-full border-2 border-amber-500/35 animate-spin" />
          </div>

          {/* Hero Headline */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="w-full"
          >
            <h1 className="font-display text-5xl sm:text-7xl lg:text-8xl font-black tracking-tighter text-amber-300 sm:text-amber-400 leading-[0.95]">
              WELCOME, PLAYERS!
            </h1>
            <p className="mt-5 text-sm sm:text-base sm:text-[1.2rem] text-amber-300/80 lg:text-lg lg:tracking-widest">
              Your journey to DPL Season 2 starts here.
            </p>
          </motion.div>

          {/* Registration Status */}
          <motion.div
            initial={{ opacity: 0, y: 34 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="flex flex-wrap items-center justify-center gap-4"
          >
            <motion.div className="flex items-center gap-2">
              <Trophy size={16} className="text-amber-400" />
              <p className="ml-1 text-sm sm:text-base text-amber-300/80">
                {registrationOpen ? "REGISTRATION OPEN" : "REGISTRATION CLOSED"}
              </p>
            </motion.div>
            <motion.div className="flex items-center gap-2">
              <CalendarDays size={16} className="text-amber-400" />
              <span className="text-sm sm:text-base sm:text-amber-300">PLAYER REGISTRATION IS NOW OPEN</span>
            </motion.div>
          </motion.div>

          {/* Call to Action */}
          <motion.div
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-center justify-center w-full"
          >
            <motion.button
              onClick={onRegisterClick}
              whileHover={registrationOpen !== false ? { scale: 1.045 } : undefined}
              whileTap={registrationOpen !== false ? { scale: 0.985 } : undefined}
              className="inline-flex items-center justify-center gap-3 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 text-[#1a1206] font-black tracking-widest px-9 py-5 sm:px-14 sm:py-6 text-lg sm:text-xl transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-amber-500/40 disabled:opacity-50 disabled:grayscale"
            >
              <span className="text-lg sm:text-2xl font-black tracking-tight sm:text-[2rem] sm:text-amber-300">
                REGISTER NOW
              </span>
              <UserGroup size={20} className="ml-1" />
            </motion.button>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
