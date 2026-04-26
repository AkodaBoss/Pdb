"use client";

import { motion } from "motion/react";
import { useSiteSettings } from "./site-settings-provider";

export function Hero() {
  const { settings } = useSiteSettings();

  const containerVariants: any = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
      },
    },
  };

  const itemVariants: any = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: "easeOut" } },
  };

  return (
    <section className="relative overflow-hidden w-full mx-auto max-w-7xl flex flex-col md:flex-row gap-6 mb-12">
      <motion.div
        className="flex-[1.2] flex flex-col justify-center bg-black/5 dark:bg-white/5 backdrop-blur-xl border border-black/10 dark:border-white/10 rounded-3xl p-10 relative overflow-hidden text-left"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <div className="absolute top-0 right-0 p-6 opacity-20 dark:opacity-30 pointer-events-none">
          <svg width="120" height="120" viewBox="0 0 24 24" fill="none" stroke="var(--primary-gold)" strokeWidth="0.5">
            <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
          </svg>
        </div>
        
        <motion.h1 variants={itemVariants} className="text-5xl md:text-6xl font-light leading-tight mb-6">
          Elevate Your <br/>
          <span className="italic font-serif text-[var(--primary-gold)] bg-gradient-to-r from-[var(--primary-gold)] to-transparent bg-[length:100%_2px] bg-bottom bg-no-repeat pb-2 tracking-wide">
            {settings?.business_name || "Style & Beauty"}
          </span>
        </motion.h1>
        
        <motion.p variants={itemVariants} className="text-lg md:text-xl text-black/60 dark:text-white/60 mb-8 max-w-2xl mx-auto md:mx-0 font-light">
          Experience uncompromising luxury and elegance. Where your beauty vision becomes reality.
        </motion.p>
        
        <motion.div variants={itemVariants} className="mt-6 flex flex-wrap gap-4">
          <button className="px-8 py-4 bg-[var(--primary-gold)] text-white dark:text-black font-semibold rounded-xl text-sm uppercase tracking-tighter hover:brightness-110 transition-all shadow-[0_0_15px_rgba(212,175,55,0.3)]">
            Book Appointment
          </button>
          <button className="px-8 py-4 bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/20 rounded-xl text-sm uppercase tracking-tighter hover:bg-black/10 dark:hover:bg-white/10 transition-all font-semibold">
            View Gallery
          </button>
        </motion.div>
      </motion.div>
    </section>
  );
}
