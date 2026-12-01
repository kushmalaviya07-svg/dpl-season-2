"use client";

import { motion } from "framer-motion";
import { Shield, Users as UserGroup } from "lucide-react";

interface Props {
  managedBy: string;
  organizationStatement: string;
}

/**
 * "MANAGED BY" section — elegant recognition of the tournament organizers.
 * Dark background with gold accents, subtle grid texture, premium typography.
 */
export default function ManagedBy({ managedBy, organizationStatement }: Props) {
  return (
    <section id="managed-by" className="relative z-10 mx-auto max-w-6xl scroll-mt-24 px-4 py-20 sm:py-28">
      {/* Grid background overlay */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-0 left-0 w-full h-full opacity-3" />
        <svg className="absolute top-0 left-0 w-full h-full pointer-events-none">
          <defs>
            <pattern id="grid-pattern" width="40" height="40" patternUnits="userSpaceOnUse" opacity="0.15">
              <path d="M 40 0 L 0 0 0 40" stroke="currentColor" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid-pattern)" />
        </svg>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 60 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="relative mx-auto"
      >
        {/* Section label */}
        <div className="flex items-center gap-3 mb-16 sm:mb-20">
          <div className="h-[1px] w-[16px] bg-gradient-to-r from-transparent to-amber-500/60" />
          <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.5em] text-amber-300">
            <Shield size={13} /> MANAGED BY
          </span>
        </div>

        {/* Main title */}
        <motion.h2
          initial={{ opacity: 0, y: 36, filter: "blur(20px)" }}
          whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.9, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="font-display text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight text-amber-300 sm:text-amber-400 leading-[0.95] mb-4"
        >
          {managedBy}
        </motion.h2>

        {/* Content cards */}
        <div className="max-w-2xl mx-auto space-y-10 sm:space-y-12 sm:grid-cols-2">
          {/* Organizational description */}
          <div className="rounded-xl border border-amber-500/20 bg-white/[0.03] backdrop-blur-lg p-8 sm:p-10">
            <p className="text-base sm:text-lg text-amber-300/70 leading-relaxed sm:leading-relaxed">
              {organizationStatement}
            </p>
          </div>

          {/* Recognition */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="flex flex-col items-center justify-center gap-4 rounded-xl border border-amber-500/25 bg-white/[0.04] backdrop-blur-lg p-6 sm:p-8">
            <UserGroup size={32} className="text-amber-400 mb-4 -rotate-12" />
            <h3 className="font-semibold text-amber-300 sm:text-xl text-center sm:text-left">
              Dedicated to the spirit of cricket
            </h3>
            <p className="text-sm sm:text-base text-amber-300/60 text-center sm:text-left">
              Organized and managed by a team passionate about the game.
            </p>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}
