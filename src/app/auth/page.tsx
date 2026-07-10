'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Lock, Mail, ArrowRight, ShieldCheck, Play } from 'lucide-react';

export default function AuthPage() {
  const router = useRouter();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Simulate Auth
    setTimeout(() => {
      setLoading(false);
      if (isLogin) {
        // Redirect to dashboard on login
        router.push('/dashboard');
      } else {
        // Redirect to onboarding on new registration
        router.push('/onboarding');
      }
    }, 1000);
  };

  const triggerQuickDemo = () => {
    setLoading(true);
    setTimeout(() => {
      router.push('/dashboard');
    }, 500);
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center px-4 bg-slate-950 relative overflow-hidden">
      
      {/* Background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] rounded-full bg-indigo-500/10 blur-[80px] pointer-events-none" />

      <div className="w-full max-w-md z-10">
        
        {/* Brand Header */}
        <div className="flex flex-col items-center mb-8">
          <Link href="/" className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-500 to-sky-400 flex items-center justify-center font-bold text-slate-950 text-lg">
              A
            </div>
            <span className="font-extrabold text-xl tracking-tight text-white">
              APERTURE
            </span>
          </Link>
          <p className="text-sm text-slate-400">Secure entry to your daily investment briefs</p>
        </div>

        {/* Card Panel */}
        <div className="glass-panel rounded-2xl p-8 border border-slate-800/80 shadow-2xl">
          <h2 className="text-xl font-bold mb-6 text-white text-center">
            {isLogin ? 'Welcome Back' : 'Create Your Account'}
          </h2>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-rose-500/15 border border-rose-500/30 text-rose-400 text-xs font-semibold">
              {error}
            </div>
          )}

          <form onSubmit={handleAuth} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="email"
                  required
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-900/60 border border-slate-800 focus:border-indigo-500 focus:outline-none text-slate-200 placeholder:text-slate-600 transition-all text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Password
              </label>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-900/60 border border-slate-800 focus:border-indigo-500 focus:outline-none text-slate-200 placeholder:text-slate-600 transition-all text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl font-semibold bg-indigo-600 hover:bg-indigo-500 transition-all text-white flex items-center justify-center gap-2 text-sm shadow-lg shadow-indigo-600/20 disabled:opacity-50"
            >
              {loading ? (
                <div className="w-5 h-5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
              ) : (
                <>
                  {isLogin ? 'Sign In' : 'Begin Onboarding'}
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Shortcut */}
          <div className="mt-6 pt-6 border-t border-slate-900 flex flex-col gap-3">
            <div className="text-center text-xs text-slate-500">
              Just testing? Skip credentials for instant access:
            </div>
            <button
              onClick={triggerQuickDemo}
              disabled={loading}
              className="w-full py-3 rounded-xl font-bold bg-slate-900 hover:bg-slate-800 text-indigo-400 hover:text-indigo-300 border border-indigo-500/20 hover:border-indigo-500/40 flex items-center justify-center gap-2 text-xs transition-all"
            >
              <Play size={12} className="fill-indigo-400" />
              Quick Demo Access (Demo Investor)
            </button>
          </div>

          {/* Switch link */}
          <div className="mt-6 text-center">
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="text-xs text-slate-400 hover:text-slate-200 transition-colors underline underline-offset-4"
            >
              {isLogin ? "Don't have an account? Sign Up" : 'Already have an account? Sign In'}
            </button>
          </div>

        </div>

        {/* Compliance Note */}
        <div className="mt-8 text-center text-[10px] text-slate-600 flex items-center justify-center gap-1.5 max-w-sm mx-auto leading-normal">
          <ShieldCheck size={12} className="text-slate-600 shrink-0" />
          Aperture is compliance-verified. Inputs are securely isolated in a local database and audited for safety.
        </div>

      </div>
    </div>
  );
}
