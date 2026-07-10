'use client';

export default function LoadingScreen({ message = 'Loading…' }: { message?: string }) {
  return (
    <div className="min-h-screen bg-background flex flex-col justify-center items-center gap-4">
      <div className="w-8 h-8 rounded-full border-2 border-white/10 border-t-white/60 animate-spin" />
      <span className="text-sm text-muted font-medium tracking-wide">{message}</span>
    </div>
  );
}
