'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutGrid, PieChart, FileText, Eye, Settings } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/ui/cn';

const navItems = [
  { name: 'Dashboard', path: '/dashboard', icon: LayoutGrid },
  { name: 'Portfolio', path: '/portfolio', icon: PieChart },
  { name: 'Brief', path: '/brief/today', icon: FileText },
  { name: 'History', path: '/brief/history', icon: FileText },
  { name: 'Settings', path: '/settings', icon: Settings },
];

export default function BottomNavigation() {
  const pathname = usePathname();

  const isActive = (path: string) => {
    if (path === '/dashboard') return pathname === '/dashboard';
    if (path === '/brief/today') return pathname.startsWith('/brief');
    return pathname.startsWith(path);
  };

  return (
    <nav
      aria-label="Main navigation"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-3 pb-[calc(0.75rem+var(--safe-area-bottom))] safe-x sm:px-4"
    >
      <div className="nav-blur pointer-events-auto flex min-h-[var(--nav-height)] w-full max-w-mobile items-center gap-0.5 rounded-[28px] px-1.5 py-2 shadow-nav md:max-w-[560px] xl:max-w-[640px]">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.path);
          return (
            <Link
              key={item.path}
              href={item.path}
              aria-current={active ? 'page' : undefined}
              aria-label={item.name}
              className={cn(
                'touch-target relative flex min-h-[44px] min-w-0 flex-1 flex-col items-center justify-center rounded-[20px] px-1.5 py-2.5 transition-colors',
                active ? 'text-foreground' : 'text-muted hover:text-foreground'
              )}
            >
              {active && (
                <motion.div
                  layoutId="nav-indicator"
                  className="absolute inset-0 rounded-[20px] bg-white/[0.075]"
                  transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                />
              )}
              <Icon size={18} strokeWidth={active ? 2 : 1.7} className="relative z-10" />
              <span className="relative z-10 mt-1 w-full truncate text-center text-[9px] font-medium tracking-tight min-[360px]:text-[10px]">
                {item.name}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
