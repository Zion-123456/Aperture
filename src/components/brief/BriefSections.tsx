'use client';

import Link from 'next/link';
import { ArrowLeft, Brain } from 'lucide-react';
import { motion } from 'framer-motion';

interface BriefSectionProps {
  title: string;
  children: React.ReactNode;
  delay?: number;
}

export function BriefSection({ title, children, delay = 0 }: BriefSectionProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.45 }}
      className="space-y-3"
    >
      <h2 className="text-[18px] font-semibold tracking-[-0.02em] text-foreground">{title}</h2>
      <div className="editorial-copy">{children}</div>
    </motion.section>
  );
}

export function BriefGridSection({
  sections,
}: {
  sections: { title: string; content: string }[];
}) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {sections.map((section, idx) => (
        <motion.div
          key={section.title}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 + idx * 0.08 }}
          className="aperture-card p-5 space-y-3"
        >
          <h3 className="text-[16px] font-semibold tracking-[-0.02em] text-foreground">{section.title}</h3>
          <p className="text-[14px] leading-[1.7] text-white/70">{section.content}</p>
        </motion.div>
      ))}
    </div>
  );
}

export function ActionChecklist({ items }: { items: string[] }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5 }}
      className="aperture-card p-6 space-y-4"
    >
      <h2 className="text-[18px] font-semibold tracking-[-0.02em] text-foreground">Action Checklist</h2>
      <ul className="space-y-3">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-3">
            <div className="mt-0.5 h-4 w-4 shrink-0 rounded border border-white/18 bg-white/[0.02]" />
            <span className="text-[14px] leading-relaxed text-white/72">{item}</span>
          </li>
        ))}
      </ul>
    </motion.section>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  index,
}: {
  eyebrow: string;
  title: string;
  index?: number;
}) {
  return (
    <div className="flex items-baseline gap-3 pt-2">
      {index !== undefined && (
        <span className="font-editorial text-[22px] leading-none text-white/20">{index}</span>
      )}
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-accent-blue/70">
          {eyebrow}
        </p>
        <h2 className="mt-1 text-[19px] font-semibold tracking-[-0.02em] text-foreground">
          {title}
        </h2>
      </div>
    </div>
  );
}

export function BriefBackNav({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="touch-target inline-flex min-h-[44px] items-center gap-1.5 rounded-pill border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-sm text-muted transition-colors hover:text-foreground"
    >
      <ArrowLeft size={16} />
      {label}
    </Link>
  );
}

export function ThoughtProcessLink({ briefId }: { briefId: string }) {
  return (
    <Link
      href={`/brief/${briefId}/thought-process`}
      className="touch-target mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-pill border border-white/[0.08] bg-white/[0.03] px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-white/[0.06]"
    >
      <Brain size={16} />
      View AI thought process
    </Link>
  );
}
