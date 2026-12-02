"use client";

import { motion } from "framer-motion";
import { Sparkles, Shield } from "lucide-react";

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
 * Cinematic sponsor showcase.
 * Logos come from the API (Supabase public bucket when customized),
 * falling back to the bundled originals in /public/logos.
 * object-contain preserves original proportions.
 */
export default function Sponsors({ titleSponsor, teamSponsors }: Props) {
  return (
    <section id="sponsors" className="relative z-10 mx-auto max-w-6xl scroll-mt-20 px-4 py-20 sm:py-24">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.7 }}
        className="text-center"
      >
        <p className="font-display text-sm tracking-[0.45em] text-gold-400">OUR PARTNERS</p>
        <h2 className="mt-3 font-display text-4xl font-bold tracking-wide sm:text-5xl">
          <span className="text-white/90">SPONSORED AND MANAGED BY</span>
        </h2>
        <p className="mt-4 font-display text-2xl tracking-[0.2em] text-gold-gradient sm:text-3xl">
          DEVADHIRAJ YUVA MANDAL
        </p>
        <div className="shimmer-line mx-auto mt-6 w-52" />
      </motion.div>

      {/* Title sponsor — big cinematic card */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.75, delay: 0.1 }}
        className="glass glass-gold border-animated relative mx-auto mt-12 max-w-md overflow-hidden rounded-3xl p-10 text-center"
      >
        <div className="floodlight absolute -top-24 left-1/2 h-56 w-56 -translate-x-1/2 bg-[radial-gradient(circle,rgba(232,185,58,0.18),transparent_60%)]" />
        <p className="text-[11px] font-semibold tracking-[0.35em] text-electric-300">
          TITLE SPONSOR & MANAGED BY
        </p>
        <motion.div
          whileHover={{ scale: 1.04 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
          className="relative mx-auto mt-6"
        >
          <div className="absolute inset-0 -z-10 rounded-2xl bg-gold-500/15 blur-2xl" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={titleSponsor.url}
            alt={titleSponsor.label}
            className="mx-auto h-40 w-40 rounded-2xl object-contain"
            loading="lazy"
          />
        </motion.div>
        <p className="mt-6 font-display text-lg font-semibold tracking-[0.18em] text-white/90">
          DEVADHIRAJ YUVA MANDAL
        </p>
      </motion.div>

      {/* Team sponsors */}
      <p className="mt-16 text-center font-display text-sm tracking-[0.4em] text-white/55">
        <Sparkles size={14} className="mr-2 inline text-gold-400" />
        TEAM SPONSORS
      </p>

      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {teamSponsors.map((s, i) => (
          <motion.div
            key={s.id}
            initial={{ opacity: 0, y: 36 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.6, delay: i * 0.09 }}
            whileHover={{ y: -6 }}
            className="glass group relative overflow-hidden rounded-2xl p-7 text-center transition-shadow hover:shadow-[0_20px_50px_rgba(232,185,58,0.12)]"
          >
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold-500/60 to-transparent opacity-0 transition group-hover:opacity-100" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={s.url}
              alt={s.label}
              className="mx-auto h-28 w-full object-contain transition duration-500 group-hover:scale-105"
              loading="lazy"
            />
            <p className="mt-5 font-display text-sm font-medium tracking-[0.14em] text-white/75 transition group-hover:text-gold-300">
              {s.label}
            </p>
          </motion.div>
        ))}
      </div>

      <motion.p
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ delay: 0.3 }}
        className="mt-10 flex items-center justify-center gap-2 text-center text-xs text-white/35"
      >
        <Shield size={13} /> Official sponsor logos are managed by the tournament administrators.
      </motion.p>
    </section>
  );
}
