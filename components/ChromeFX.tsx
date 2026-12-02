"use client";

import { motion, useScroll, useSpring, useReducedMotion } from "framer-motion";

/**
 * Global chrome: scroll progress hairline + film grain texture.
 * Cheap, fixed-position, pointer-events-none.
 */
export default function ChromeFX() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 26, mass: 0.4 });
  const reduced = useReducedMotion();

  return (
    <>
      <motion.div className="scroll-progress inset-x-0" style={{ scaleX }} aria-hidden />
      {!reduced && <div className="grain" aria-hidden />}
    </>
  );
}
