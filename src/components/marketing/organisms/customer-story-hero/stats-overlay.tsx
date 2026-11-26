"use client";

import type { StoryStat } from "@/content/pages/customer-stories";
import { motion, type Variants } from "motion/react";

const ease = [0.25, 0.46, 0.45, 0.94] as const;
const item: Variants = {
  hidden: { opacity: 0, y: 15 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease } },
};
const value: Variants = {
  hidden: { scale: 0.95 },
  visible: { scale: 1, transition: { duration: 0.3, ease } },
};
const label: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 0.9, transition: { duration: 0.3, delay: 0.05, ease } },
};

/** Stats over the hero image; staggers in once 100px inside the viewport. */
export function StoryStatsOverlay({ stats }: { stats: StoryStat[] }) {
  return (
    <motion.div
      className="flex justify-center gap-x-20"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-100px" }}
      variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
    >
      {stats.map((s) => (
        <motion.div key={s.label} className="text-center text-white" variants={item}>
          <motion.p className="text-xl sm:text-2xl" variants={value}>
            {s.value}
          </motion.p>
          <motion.p className="text-xs font-light opacity-90 sm:text-sm" variants={label}>
            {s.label}
          </motion.p>
        </motion.div>
      ))}
    </motion.div>
  );
}
