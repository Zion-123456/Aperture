'use client';

import { motion, HTMLMotionProps } from 'framer-motion';
import { cn } from '@/lib/ui/cn';

interface CardProps extends HTMLMotionProps<'div'> {
  variant?: 'default' | 'elevated' | 'gradient';
  gradientClass?: string;
  hover?: boolean;
}

export default function Card({
  children,
  className,
  variant = 'default',
  gradientClass,
  hover = false,
  ...props
}: CardProps) {
  const baseClass =
    variant === 'elevated'
      ? 'aperture-card-elevated'
      : variant === 'gradient'
        ? cn('rounded-card border border-white/[0.06]', gradientClass || 'recommendation-gradient')
        : 'aperture-card';

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.25, 0.1, 0.25, 1] }}
      whileHover={hover ? { y: -2, scale: 1.01 } : undefined}
      whileTap={hover ? { scale: 0.992 } : undefined}
      className={cn(baseClass, 'shadow-card overflow-hidden', className)}
      {...props}
    >
      {children}
    </motion.div>
  );
}
