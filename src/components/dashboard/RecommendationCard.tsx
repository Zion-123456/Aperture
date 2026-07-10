'use client';

import Card from '@/components/ui/Card';
import {
  getActionColor,
  getRecommendationGradientClass,
  PrimaryAction,
} from '@/lib/ui/briefHelpers';

interface RecommendationCardProps {
  action: PrimaryAction;
  confidence: number;
  rationale: string;
}

export default function RecommendationCard({
  action,
  confidence,
  rationale,
}: RecommendationCardProps) {
  return (
    <Card
      variant="gradient"
      gradientClass={getRecommendationGradientClass(action)}
      className="p-6 md:p-7"
    >
      <div className="flex flex-col gap-5 min-[380px]:flex-row min-[380px]:items-start min-[380px]:justify-between">
        <div className="min-w-0">
          <p className="mb-3 text-[13px] font-medium text-white/62">Today&apos;s Recommendation</p>
          <p className={`text-recommendation-value ${getActionColor(action)}`}>{action}</p>
        </div>
        <div className="shrink-0 text-left min-[380px]:text-right">
          <p className="mb-3 text-[13px] font-medium text-white/62">Confidence</p>
          <p className="text-[clamp(36px,9vw,42px)] font-bold leading-none tracking-[-0.04em] text-foreground">
            {confidence}%
          </p>
        </div>
      </div>

      <div className="mt-7 hairline-divider pt-4">
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/45">Reason</p>
        <p className="max-w-[34ch] text-sm leading-relaxed text-white/72">{rationale}</p>
      </div>
    </Card>
  );
}
