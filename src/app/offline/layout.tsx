import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Offline | Aperture',
  description: 'You are currently offline. Reconnect to use Aperture.',
};

export default function OfflineLayout({ children }: { children: React.ReactNode }) {
  return children;
}
