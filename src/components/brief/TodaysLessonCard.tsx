'use client';

import { motion } from 'framer-motion';
import { GraduationCap, Quote } from 'lucide-react';

interface TodaysLessonCardProps {
  lesson: string;
}

export default function TodaysLessonCard({ lesson }: TodaysLessonCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="aperture-card p-6 space-y-4"
    >
      <div className="flex items-center gap-2.5">
        <GraduationCap size={16} className="text-accent-blue" />
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/45">
          Today&apos;s Lesson
        </p>
      </div>

      <div className="flex gap-3">
        <Quote size={22} className="mt-0.5 shrink-0 text-accent-blue/50" />
        <p className="text-[15px] leading-[1.65] tracking-[-0.01em] text-white/85">
          {lesson}
        </p>
      </div>

      <p className="border-t border-white/[0.06] pt-3 text-[12px] leading-relaxed text-white/40">
        Small lessons, repeated, are how good investors are built.
      </p>
    </motion.div>
  );
}
