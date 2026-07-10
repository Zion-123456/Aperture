'use client';

import Link from 'next/link';

export default function OfflinePage() {
  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center bg-slate-950 overflow-hidden px-6">
      {/* Background glow effects */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[60%] rounded-full bg-indigo-900/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[60%] rounded-full bg-sky-900/10 blur-[120px] pointer-events-none" />

      <div className="relative z-10 flex flex-col items-center text-center max-w-md gap-6">
        {/* Aperture logo */}
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-indigo-500 to-sky-400 flex items-center justify-center font-black text-slate-950 text-4xl shadow-2xl shadow-indigo-500/30 mb-2">
          A
        </div>

        {/* Offline icon ring */}
        <div className="relative">
          <div className="w-24 h-24 rounded-full border-2 border-slate-800 bg-slate-900/60 flex items-center justify-center">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="44"
              height="44"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-slate-500"
            >
              <line x1="1" y1="1" x2="23" y2="23" />
              <path d="M16.72 11.06A10.94 10.94 0 0 1 19 12.55" />
              <path d="M5 12.55a10.94 10.94 0 0 1 5.17-2.39" />
              <path d="M10.71 5.05A16 16 0 0 1 22.56 9" />
              <path d="M1.42 9a15.91 15.91 0 0 1 4.7-2.88" />
              <path d="M8.53 16.11a6 6 0 0 1 6.95 0" />
              <line x1="12" y1="20" x2="12.01" y2="20" />
            </svg>
          </div>
          {/* Pulse ring */}
          <div className="absolute inset-0 rounded-full border border-slate-700 animate-ping opacity-20" />
        </div>

        <div className="space-y-3">
          <h1 className="text-3xl font-black tracking-tight text-white">
            You&apos;re Offline
          </h1>
          <p className="text-slate-400 leading-relaxed text-base">
            It looks like you&apos;ve lost your internet connection. Your most recent
            brief may still be available if you&apos;ve visited it before.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 w-full">
          <Link
            href="/dashboard"
            className="flex-1 glow-button px-6 py-3 rounded-xl font-bold text-white text-sm flex items-center justify-center gap-2 transition-all hover:scale-105"
          >
            View Cached Brief
          </Link>
          <button
            onClick={() => window.location.reload()}
            className="flex-1 px-6 py-3 rounded-xl font-semibold border border-slate-800 hover:border-slate-700 bg-slate-900/30 hover:bg-slate-900/60 text-slate-300 text-sm transition-all"
          >
            Try Again
          </button>
        </div>

        <p className="text-xs text-slate-600">
          Aperture caches your latest brief for offline reading.
        </p>
      </div>
    </div>
  );
}
