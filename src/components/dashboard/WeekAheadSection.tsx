'use client';

import Card from '@/components/ui/Card';
import { motion } from 'framer-motion';

interface WeekEvent {
  day: string;
  title: string;
  description: string;
}

interface WeekAheadSectionProps {
  events: WeekEvent[];
}

export default function WeekAheadSection({ events }: WeekAheadSectionProps) {
  return (
    <section>
      <Card className="p-6">
        <h3 className="mb-4 text-section-title text-foreground">Your Week Ahead</h3>
        <div className="space-y-3">
          {events.map((event, idx) => (
            <motion.div
              key={event.day + event.title}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + idx * 0.1 }}
              className="flex items-start gap-3 rounded-inner border border-white/[0.04] bg-white/[0.025] px-4 py-3"
            >
              <div className="mt-1 h-2 w-2 shrink-0 rounded-full bg-white/70" />
              <div className="min-w-0">
                <p className="flex flex-wrap items-center text-[13px] font-semibold text-foreground">
                  {event.day}
                  <span className="mx-2 text-white/26">|</span>
                  {event.title}
                </p>
                <p className="mt-1 text-[13px] leading-relaxed text-muted">{event.description}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </Card>
    </section>
  );
}
