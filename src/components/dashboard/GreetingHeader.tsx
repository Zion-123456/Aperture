'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { getGreeting } from '@/lib/ui/briefHelpers';

interface GreetingHeaderProps {
  name: string;
  briefDate: string;
  marketSummary: string;
  briefId: string;
}

export default function GreetingHeader({
  name,
  briefDate,
  marketSummary,
  briefId,
}: GreetingHeaderProps) {
  const firstName = name.split(' ')[0];

  return (
    <header className="space-y-5 pt-2">
      <motion.h1
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-greeting text-foreground tracking-[-0.04em] leading-[1.05]"
      >
        {getGreeting()}, <span className="name-gradient">{firstName}.</span>
      </motion.h1>

      <div className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-section-title text-foreground">Today&apos;s Brief</h2>
            <p className="mt-1 text-[13px] text-muted">{briefDate}</p>
          </div>
          <Link
            href={`/brief/${briefId}`}
            className="touch-target inline-flex min-h-[44px] items-center gap-1.5 rounded-pill border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-[12px] font-medium text-foreground/88 transition-colors hover:bg-white/[0.06]"
          >
            Analysis
            <ArrowRight size={13} />
          </Link>
        </div>
        <p className="max-w-[34ch] text-sm leading-relaxed text-muted">{marketSummary}</p>
      </div>
    </header>
  );
}
