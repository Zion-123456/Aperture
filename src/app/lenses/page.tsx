'use client';

import { useState, useEffect } from 'react';
import Navigation from '@/components/Navigation';
import { 
  Layers, 
  ShieldCheck, 
  TrendingUp, 
  Globe, 
  Lock, 
  Activity, 
  HelpCircle 
} from 'lucide-react';
import { LensOutput } from '@/types/database';
import { LENS_PHILOSOPHIES } from '@/lib/constants/lenses';

export default function LensesPage() {
  const [lenses, setLenses] = useState<LensOutput[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadLenses() {
      try {
        const res = await fetch('/api/dashboard');
        if (res.ok) {
          const json = await res.json();
          setLenses(json.lenses || []);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadLenses();
  }, []);

  const lensConfig = {
    value: { icon: ShieldCheck, color: 'text-emerald-400 border-emerald-500/20 bg-emerald-500/5' },
    growth: { icon: TrendingUp, color: 'text-sky-400 border-sky-500/20 bg-sky-500/5' },
    africa: { icon: Globe, color: 'text-amber-400 border-amber-500/20 bg-amber-500/5' },
    defensive: { icon: Lock, color: 'text-violet-400 border-violet-500/20 bg-violet-500/5' },
    momentum: { icon: Activity, color: 'text-rose-400 border-rose-500/20 bg-rose-500/5' }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col pb-24 md:pb-6">
      <Navigation />

      <main className="flex-grow max-w-6xl mx-auto w-full px-4 md:px-8 py-8 space-y-8">
        
        {/* Page Header */}
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <Layers className="text-indigo-400" size={24} />
            Five ways to see the market
          </h1>
          <p className="text-sm text-slate-400 max-w-xl">
            Different investors read the same market in very different ways. Here's how each of Aperture's five lenses sees today.
          </p>
        </div>

        {loading ? (
          <div className="text-center py-12 text-slate-500 text-sm">
            <div className="w-8 h-8 rounded-full border-2 border-indigo-600/30 border-t-indigo-500 animate-spin mx-auto mb-2" />
            Loading comparison...
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Object.entries(LENS_PHILOSOPHIES).map(([key, phi]) => {
              const currentOutput = lenses.find(l => l.lens_id === key);
              const config = lensConfig[key as keyof typeof lensConfig];
              const Icon = config.icon;

              return (
                <div 
                  key={key}
                  className="glass-panel rounded-3xl p-6 border border-slate-800/60 shadow-xl flex flex-col justify-between"
                >
                  <div className="space-y-4">
                    {/* Header */}
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${config.color}`}>
                        <Icon size={20} />
                      </div>
                      <div>
                        <h3 className="font-bold text-white text-sm">{phi.name}</h3>
                        <span className="text-[9px] text-slate-500 uppercase font-semibold">How this lens thinks</span>
                      </div>
                    </div>

                    {/* Philosophy description */}
                    <p className="text-xs text-slate-400 leading-relaxed border-l border-slate-800 pl-3 italic">
                      {phi.philosophy}
                    </p>

                    {/* Today's Brief commentary */}
                    <div className="pt-4 border-t border-slate-900">
                      <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest block mb-2">What this lens sees today</span>
                      {currentOutput ? (
                        <p className="text-xs text-slate-300 leading-relaxed bg-slate-900/40 p-4 rounded-2xl border border-slate-800/50">
                          "{currentOutput.analysis_text}"
                        </p>
                      ) : (
                        <div className="text-center py-4 text-xs text-slate-600 bg-slate-900/10 rounded-2xl border border-dashed border-slate-850">
                          Today's view will appear once your brief is ready.
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Sentiment indicator */}
                  {currentOutput && (
                    <div className="mt-6 pt-4 border-t border-slate-950 flex justify-between items-center">
                      <span className="text-[10px] text-slate-500 font-bold uppercase">Today's mood</span>
                      <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ${
                        currentOutput.sentiment === 'bullish' 
                          ? 'bg-emerald-500/10 text-emerald-400' 
                          : currentOutput.sentiment === 'bearish'
                            ? 'bg-rose-500/10 text-rose-400'
                            : 'bg-slate-900 text-slate-400'
                      }`}>
                        {currentOutput.sentiment === 'bullish' 
                          ? 'Positive' 
                          : currentOutput.sentiment === 'bearish'
                            ? 'Cautious'
                            : 'Neutral'}
                      </span>
                    </div>
                  )}

                </div>
              );
            })}
          </div>
        )}

        {/* Explain Section */}
        <section className="glass-panel rounded-3xl p-6 border border-slate-900 text-slate-400 text-xs space-y-3 leading-relaxed">
          <h4 className="font-bold text-slate-200 flex items-center gap-1.5">
            <HelpCircle size={14} className="text-indigo-400" />
            Why the lenses don't always agree
          </h4>
          <p>
            Take NVIDIA. A Value investor would say it's too expensive — the price doesn't match the company's actual earnings today. But a Momentum investor would say it's on a huge run and worth riding. Both views are valid. They just have different priorities.
          </p>
          <p>
            Aperture shows you all five views side by side so you can decide which way of thinking fits your goals — rather than blending them into a single number that doesn't mean much.
          </p>
        </section>

      </main>
    </div>
  );
}
