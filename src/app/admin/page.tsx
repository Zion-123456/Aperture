'use client';

import { useState, useEffect } from 'react';
import Navigation from '@/components/Navigation';
import { 
  ShieldAlert, 
  Play, 
  Cpu, 
  Terminal, 
  Check, 
  AlertTriangle, 
  Eye, 
  Mail, 
  CheckCircle,
  FileCode,
  Calendar
} from 'lucide-react';
import { AuditLog } from '@/types/database';

export default function AdminPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [activeLog, setActiveLog] = useState<AuditLog | null>(null);
  
  // Custom Date simulator
  const [simDate, setSimDate] = useState(new Date().toISOString().split('T')[0]);

  // Review states
  const [reviewNotes, setReviewNotes] = useState('');
  const [reviewing, setReviewing] = useState(false);

  // Email template preview states
  const [showEmailPreview, setShowEmailPreview] = useState(false);

  async function loadLogs() {
    try {
      const res = await fetch('/api/logs');
      if (res.ok) {
        const json = await res.json();
        setLogs(json.logs || []);
        if (json.logs?.length > 0 && !activeLog) {
          setActiveLog(json.logs[0]);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadLogs();
  }, []);

  const triggerDailyGeneration = async () => {
    setGenerating(true);
    try {
      const res = await fetch('/api/admin/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date: simDate })
      });

      if (res.ok) {
        alert(`Successfully generated morning brief for ${simDate}!`);
        await loadLogs();
      } else {
        alert('Failed to generate. See server logs.');
      }
    } catch (err) {
      console.error(err);
      alert('Error connecting to AI service.');
    } finally {
      setGenerating(false);
    }
  };

  const handleReviewStatus = async (status: 'success' | 'warning' | 'flagged') => {
    if (!activeLog) return;
    setReviewing(true);

    try {
      const res = await fetch('/api/admin/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          logId: activeLog.id,
          status,
          notes: reviewNotes
        })
      });

      if (res.ok) {
        alert('Compliance audit status updated.');
        setReviewNotes('');
        await loadLogs();
        // Update active log locally
        setActiveLog({
          ...activeLog,
          status,
          reviewer_notes: reviewNotes
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setReviewing(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col pb-24 md:pb-6">
      <Navigation />

      <main className="flex-grow max-w-7xl mx-auto w-full px-4 md:px-8 py-8 space-y-8">
        
        {/* Header section */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
              <ShieldAlert className="text-indigo-400" size={24} />
              Admin Control Panel
            </h1>
            <p className="text-sm text-slate-400">Manage pipeline operations, review LLM prompts/outputs, and verify compliance audits.</p>
          </div>

          <div className="flex flex-wrap gap-2.5 items-center bg-slate-900/60 p-3 rounded-2xl border border-slate-800">
            <div className="flex items-center gap-1.5 text-xs text-slate-400">
              <Calendar size={14} className="text-indigo-400" />
              Target Date:
            </div>
            <input
              type="date"
              value={simDate}
              onChange={(e) => setSimDate(e.target.value)}
              className="bg-slate-950 border border-slate-800 px-3 py-1.5 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
            />
            <button
              onClick={triggerDailyGeneration}
              disabled={generating}
              className="glow-button px-4 py-2 rounded-xl text-xs font-bold text-white flex items-center gap-1.5 disabled:opacity-50"
            >
              {generating ? (
                <div className="w-3.5 h-3.5 rounded-full border border-white/30 border-t-white animate-spin" />
              ) : (
                <Play size={12} className="fill-white" />
              )}
              Run Signal Pipeline
            </button>
          </div>
        </div>

        {/* Panel layouts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* COLUMN 1 & 2: Audit Logs & Inspector (Span 2) */}
          <div className="lg:col-span-2 space-y-6">
            
            <div className="flex justify-between items-center">
              <h2 className="font-bold text-white text-base flex items-center gap-2">
                <Terminal size={18} className="text-slate-400" />
                Pipeline Audit Trail
              </h2>
              <button
                onClick={() => setShowEmailPreview(!showEmailPreview)}
                className="px-4 py-2 border border-slate-800 hover:bg-slate-900 rounded-xl text-xs text-indigo-400 font-bold flex items-center gap-1.5 transition-all"
              >
                <Mail size={14} />
                {showEmailPreview ? 'Hide Brief Simulator' : 'Preview Email Brief'}
              </button>
            </div>

            {/* EMAIL BRIEF SIMULATOR VIEW (Conditional) */}
            {showEmailPreview && (
              <section className="glass-panel rounded-3xl p-6 border border-indigo-500/25 bg-indigo-950/5 space-y-4">
                <div className="flex justify-between items-center border-b border-slate-900 pb-3">
                  <div>
                    <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest block">Transactional Email Brief</span>
                    <h3 className="font-bold text-white text-sm">Morning Dispatch Template</h3>
                  </div>
                  <span className="text-[10px] bg-slate-900 text-slate-400 px-2 py-0.5 rounded">HTML Layout</span>
                </div>
                
                {/* Mock Email Sandbox Box */}
                <div className="bg-slate-950 border border-slate-900 rounded-2xl p-6 max-w-xl mx-auto text-slate-300 font-sans text-xs space-y-4">
                  {/* Email header */}
                  <div className="text-center border-b border-slate-900 pb-4">
                    <span className="text-indigo-400 font-bold tracking-widest uppercase block text-[10px]">Aperture Copilot</span>
                    <h2 className="text-white text-base font-black mt-1">Your Daily Briefing — {simDate}</h2>
                  </div>

                  <p>Hello Demo Investor,</p>
                  
                  <p>Here is your personalized investment signals briefing curated under your <strong className="text-indigo-300">Medium Risk</strong> profile configuration.</p>

                  {/* recommended section */}
                  <div className="bg-indigo-950/30 border border-indigo-500/10 p-4 rounded-xl space-y-2">
                    <span className="text-[9px] uppercase tracking-wider text-indigo-400 font-bold block">★ Recommended Core Action</span>
                    <p className="text-white font-bold leading-normal">Add AAPL to watchlist for safety; hold NVDA with minor profit taking.</p>
                    <p className="text-[11px] text-slate-400 leading-normal">Rationale: A balanced profile warrants a hybrid core-satellite approach: capturing Apple's structural stability while riding NVIDIA's growth wave with defined risk ceilings.</p>
                  </div>

                  {/* Opportunities */}
                  <div className="space-y-2">
                    <h4 className="font-bold text-white text-xs border-b border-slate-900 pb-1">Opportunities & Stance Updates</h4>
                    <div className="grid grid-cols-2 gap-2 text-[11px]">
                      <div className="bg-slate-900 p-2.5 rounded-lg">
                        <strong className="text-emerald-400 block">NVDA: Buy</strong>
                        Unrivaled AI market share and data center revenue momentum.
                      </div>
                      <div className="bg-slate-900 p-2.5 rounded-lg">
                        <strong className="text-indigo-400 block">AAPL: Hold</strong>
                        Strong ecosystem and consumer lock-in offset temporary hardware sales flatness.
                      </div>
                    </div>
                  </div>

                  {/* Disclaimer footer */}
                  <div className="border-t border-slate-900 pt-4 text-[9px] text-slate-600 leading-normal">
                    <strong>Disclaimer:</strong> This message was generated automatically by Aperture AI copilot pipelines. All summaries are decision-support only and do not constitute professional licensed financial advisement or guaranteed returns. 
                    <br />
                    <a href="#" className="text-indigo-500 underline mt-1 block">Manage notification frequencies in Settings</a>
                  </div>
                </div>
              </section>
            )}

            {/* Logs list & details split */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Logs List */}
              <div className="glass-panel rounded-3xl p-4 border border-slate-800/60 shadow-xl max-h-[600px] overflow-y-auto space-y-2">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider px-2 block mb-2">History Logs ({logs.length})</span>
                
                {logs.map((log) => {
                  const isActive = activeLog?.id === log.id;
                  return (
                    <button
                      key={log.id}
                      onClick={() => {
                        setActiveLog(log);
                        setReviewNotes(log.reviewer_notes || '');
                      }}
                      className={`w-full p-3 rounded-2xl border text-left transition-all flex flex-col gap-1.5 ${
                        isActive 
                          ? 'bg-indigo-500/10 border-indigo-500/40 text-slate-200' 
                          : 'bg-slate-900/20 border-slate-900 hover:border-slate-800/60 text-slate-400'
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <span className="font-extrabold text-[11px] truncate max-w-[120px]">{log.action}</span>
                        <span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded ${
                          log.status === 'success' 
                            ? 'bg-emerald-500/10 text-emerald-400' 
                            : log.status === 'warning'
                              ? 'bg-amber-500/10 text-amber-400'
                              : 'bg-rose-500/10 text-rose-400'
                        }`}>
                          {log.status}
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-[9px] text-slate-500 font-medium">
                        <span>{log.prompt_version}</span>
                        <span>{new Date(log.timestamp).toLocaleTimeString()}</span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Log details */}
              <div className="glass-panel rounded-3xl p-6 border border-slate-800/60 shadow-xl max-h-[600px] overflow-y-auto space-y-4">
                {activeLog ? (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center border-b border-slate-900 pb-3">
                      <div>
                        <span className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider block">Log details</span>
                        <h4 className="font-extrabold text-white text-sm truncate max-w-[150px]">{activeLog.action}</h4>
                      </div>
                      <span className="text-[10px] text-slate-500 font-mono">{activeLog.prompt_version}</span>
                    </div>

                    <div className="space-y-2.5">
                      <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Raw inputs context</span>
                      <pre className="p-3 bg-slate-950 border border-slate-900 rounded-xl text-[10px] text-slate-400 overflow-x-auto font-mono max-h-36">
                        {JSON.stringify(JSON.parse(activeLog.raw_input), null, 2)}
                      </pre>
                    </div>

                    <div className="space-y-2.5">
                      <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block flex items-center gap-1">
                        <Cpu size={12} className="text-indigo-400" />
                        Raw LLM / Simulator outputs
                      </span>
                      <pre className="p-3 bg-slate-950 border border-slate-900 rounded-xl text-[10px] text-slate-400 overflow-x-auto font-mono max-h-48">
                        {JSON.stringify(JSON.parse(activeLog.raw_output), null, 2)}
                      </pre>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-20 text-xs text-slate-600">
                    Select a log from the list to audit.
                  </div>
                )}
              </div>

            </div>

          </div>

          {/* COLUMN 3: Safety Audit / Compliance Reviews */}
          <div className="space-y-6">
            
            <h2 className="font-bold text-white text-base flex items-center gap-2">
              <Cpu size={18} className="text-indigo-400" />
              Compliance Control
            </h2>

            <div className="glass-panel rounded-3xl p-6 border border-slate-800/60 shadow-xl space-y-5">
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Compliance Audit Dashboard</span>
              
              {activeLog ? (
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-slate-900/40 border border-slate-850 space-y-2">
                    <span className="text-[10px] text-slate-400 block font-semibold">Active Log Selected:</span>
                    <div className="font-bold text-white text-xs truncate">{activeLog.id}</div>
                    
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-[10px] text-slate-400">Current Status:</span>
                      <span className={`text-[9px] uppercase font-bold px-2 py-0.5 rounded ${
                        activeLog.status === 'success'
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/25'
                          : 'bg-rose-500/10 text-rose-400 border border-rose-500/25'
                      }`}>
                        {activeLog.status}
                      </span>
                    </div>
                  </div>

                  {/* Add review notes */}
                  <div className="space-y-2">
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      Add Compliance Auditor Notes
                    </label>
                    <textarea
                      rows={4}
                      placeholder="Add compliance notes or details about checks (e.g. ticker verified)..."
                      value={reviewNotes}
                      onChange={(e) => setReviewNotes(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-900 focus:border-indigo-500 focus:outline-none text-xs text-slate-200 placeholder:text-slate-600 resize-none"
                    />
                  </div>

                  {/* Review Actions */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleReviewStatus('success')}
                      disabled={reviewing}
                      className="flex-grow py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center gap-1.5 transition-all disabled:opacity-50"
                    >
                      <CheckCircle size={12} />
                      Clear Brief
                    </button>
                    <button
                      onClick={() => handleReviewStatus('flagged')}
                      disabled={reviewing}
                      className="flex-grow py-2.5 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white flex items-center justify-center gap-1.5 transition-all disabled:opacity-50"
                    >
                      <AlertTriangle size={12} />
                      Flag Output
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-10 text-xs text-slate-600">
                  Select a pipeline log to run compliance adjustments.
                </div>
              )}

            </div>

          </div>

        </div>

      </main>
    </div>
  );
}
