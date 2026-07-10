'use client';

import { ReactNode } from 'react';
import BottomNavigation from '@/components/BottomNavigation';

interface AppShellProps {
  children: ReactNode;
  showNav?: boolean;
}

export default function AppShell({ children, showNav = true }: AppShellProps) {
  return (
    <div className="relative min-h-screen min-h-[100dvh] overflow-x-clip bg-background">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-48 bg-[radial-gradient(circle_at_top,rgba(123,144,193,0.10),transparent_60%)]" />
      <div className="relative flex min-h-screen min-h-[100dvh] flex-col">
        <div className="mx-auto flex w-full max-w-mobile flex-1 flex-col md:max-w-[560px] xl:max-w-[640px]">
          {children}
        </div>
      </div>
      {showNav && <BottomNavigation />}
    </div>
  );
}
