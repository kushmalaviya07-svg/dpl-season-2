"use client";

import { motion } from "framer-motion";
import { Shield, Sparkles, Award } from "lucide-react";

interface Sponsor {
  id: string;
  label: string;
  url: string;
  custom: boolean;
}

interface Props {
  titleSponsor: Sponsor;
  teamSponsors: Sponsor[];
}

/**
 * Official sponsor showcase with premium section headers.
 * Title sponsor receives top visual priority; team sponsors in cards.
 */
export default function Sponsors({ titleSponsor, teamSponsors }: Props) {
  return (
    <section id="sponsors" className="relative z-10 mx-auto max-w-7xl scroll-mt-24 px-4 py-20 sm:py-28">
      {/* PRESENTED BY */}
      <motion.div
        initial={{ opacity: 0, y: 60 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="relative text-center overflow-hidden rounded-3xl border-0 bg-black/40 py-16 sm:py-20"
      >
        {/* Glow */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-amber-500/[0.06] to-transparent" />

        <div className="relative">
          <motion.div
            className="flex items-center justify-center gap-4 mb-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <div className="h-[1px] w-16 bg-gradient-to-r from-transparent to-amber-500/60" />
            <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.45em] text-amber-300">
              <Award size={14} /> PRESENTED BY
            </span>
            <div className="h-[1px] w-16 bg-gradient-to-l from-transparent to-amber-500/60" />
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 30, filter: "blur(12px)" }}
            whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.9, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="font-display text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-amber-300"
          >
            DEVADHIRAJ YUVA MANDAL
          </motion.h2>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.8, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="relative mx-auto mt-10 h-44 w-44"
          >
            <div className="absolute inset-0 bg-amber-500/[0.12] blur-2xl" />
            <div className="relative h-full rounded-2xl border border-amber-500/40 glass overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={titleSponsor.url}
                alt="Devadhiraj Yuva Mandal"
                className="h-full w-full object-contain"
                loading="lazy"
              />
            </div>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.7, delay: 0.5 }}
            className="mt-6 max-w-2xl mx-auto text-sm sm:text-base text-amber-300/70"
          >
            The prestigious Devadhiraj Yuva Mandal proudly presents the DPL Season 2 — an
            extraordinary cricket showcase where legends are forged and glory begins.
          </motion.p>
        </div>
      </motion.div>

      {/* Team Sponsors */}
      {teamSponsors && teamSponsors.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 60 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="mt-20"
        >
          <div className="flex items-center justify-center gap-4 mb-10">
            <div className="h-[1px] w-12 bg-gradient-to-r from-transparent to-amber-500/60" />
            <h3 className="inline-flex items-center gap-2 text-sm font-semibold tracking-[0.35em] text-amber-300">
              <Sparkles size={14} /> OFFICIAL SPONSORS &amp; PARTNERS
            </h3>
            <div className="h-[1px] w-12 bg-gradient-to-l from-transparent to-amber-500/60" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {teamSponsors.map((s, i) => (
              <motion.div
                key={s.id}
                initial={{ opacity: 0, y: 40, scale: 0.96 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.7, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
                whileHover={{ y: -8 }}
                className="relative overflow-hidden rounded-2xl border border-amber-500/25 bg-white/[0.03] backdrop-blur-lg p-8 transition-all duration-500 hover:border-amber-500/60 hover:bg-white/[0.06]"
              >
                <div className="absolute inset-0 bg-gradient-to-t from-transparent via-amber-500/[0.04] to-transparent" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={s.url}
                  alt={s.label}
                  className="mx-auto h-24 w-44 object-contain transition duration-500 hover:scale-105"
                  loading="lazy"
                />
                <p className="mt-4 text-xs font-semibold tracking-[0.2em] text-amber-300/80 uppercase">
                  {s.label}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}
    </section>
  );
}
