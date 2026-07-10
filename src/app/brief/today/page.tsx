'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import LoadingScreen from '@/components/ui/LoadingScreen';

export default function BriefTodayPage() {
  const router = useRouter();

  useEffect(() => {
    async function redirect() {
      try {
        const res = await fetch('/api/dashboard');
        if (res.ok) {
          const json = await res.json();
          if (json.latestBrief?.id) {
            router.replace(`/brief/${json.latestBrief.id}`);
            return;
          }
        }
        const fallback = await fetch('/api/brief/today');
        if (fallback.ok) {
          const fb = await fallback.json();
          if (fb.brief?.id) {
            router.replace(`/brief/${fb.brief.id}`);
            return;
          }
        }
        router.replace('/dashboard');
      } catch {
        router.replace('/dashboard');
      }
    }
    redirect();
  }, [router]);

  return <LoadingScreen message="Loading brief…" />;
}
