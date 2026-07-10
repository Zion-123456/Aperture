'use client';

import { useState, useEffect } from 'react';
import AppShell from '@/components/AppShell';
import PageTransition from '@/components/ui/PageTransition';
import LoadingScreen from '@/components/ui/LoadingScreen';
import Card from '@/components/ui/Card';
import { Bell, Check } from 'lucide-react';
import { UserProfile, Notification } from '@/types/database';
import { cn } from '@/lib/ui/cn';

export default function SettingsPage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState('');
  const [country, setCountry] = useState('');
  const [riskTolerance, setRiskTolerance] = useState<'low' | 'medium' | 'high'>('medium');
  const [budgetRange, setBudgetRange] = useState('');
  const [emailBriefs, setEmailBriefs] = useState(true);

  async function loadSettings() {
    try {
      const res = await fetch('/api/dashboard');
      if (res.ok) {
        const json = await res.json();
        setProfile(json.profile);
        setNotifications(json.notifications || []);

        if (json.profile) {
          setName(json.profile.name);
          setCountry(json.profile.country);
          setRiskTolerance(json.profile.risk_tolerance);
          setBudgetRange(json.profile.budget_range);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSettings();
  }, []);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;

    setSaving(true);
    try {
      const res = await fetch('/api/onboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...profile,
          name,
          country,
          risk_tolerance: riskTolerance,
          budget_range: budgetRange,
        }),
      });

      if (res.ok) {
        loadSettings();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const markAsRead = async (id: string) => {
    setNotifications(notifications.map((n) => (n.id === id ? { ...n, read_status: true } : n)));

    try {
      await fetch('/api/admin/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ logId: id, status: 'success' }),
      });
    } catch (err) {
      console.error(err);
    }
  };

  const inputClass =
    'min-h-[48px] w-full rounded-inner border border-white/[0.06] bg-white/[0.03] px-4 py-3 text-sm text-foreground focus:border-white/15 focus:outline-none';

  return (
    <AppShell>
      <PageTransition>
        <main className="space-y-8 px-4 pb-nav-offset pt-[calc(1.75rem+var(--safe-area-top))] sm:px-6">
          <header>
            <h1 className="text-[clamp(26px,7vw,28px)] font-bold tracking-tight text-foreground">Settings</h1>
            <p className="text-sm text-muted mt-2">Manage your account preferences.</p>
          </header>

          {loading ? (
            <LoadingScreen message="Loading preferences…" />
          ) : (
            <>
              <form onSubmit={handleSaveProfile} className="space-y-6">
                <Card className="p-6 space-y-5">
                  <h3 className="font-semibold text-foreground text-base">Personal Parameters</h3>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-medium text-muted mb-2">Name</label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-muted mb-2">Country</label>
                      <input
                        type="text"
                        required
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-muted mb-2">
                        Risk Tolerance
                      </label>
                      <select
                        value={riskTolerance}
                        onChange={(e) => setRiskTolerance(e.target.value as 'low' | 'medium' | 'high')}
                        className={inputClass}
                      >
                        <option value="low">Low (Defensive)</option>
                        <option value="medium">Medium (Balanced)</option>
                        <option value="high">High (Aggressive)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-muted mb-2">Budget Tier</label>
                      <select
                        value={budgetRange}
                        onChange={(e) => setBudgetRange(e.target.value)}
                        className={inputClass}
                      >
                        <option value="Under $10,000">Under $10,000</option>
                        <option value="$10,000 - $50,000">$10,000 - $50,000</option>
                        <option value="$50,000 - $200,000">$50,000 - $200,000</option>
                        <option value="$200,000+">$200,000+</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 border-t border-white/[0.04] pt-4 min-[380px]:flex-row min-[380px]:items-center min-[380px]:justify-between">
                    <div>
                      <span className="font-medium text-foreground text-sm block">Email brief dispatch</span>
                      <span className="text-xs text-muted">Send daily brief to your email.</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setEmailBriefs(!emailBriefs)}
                      className={cn(
                        'touch-target h-7 w-12 rounded-full p-0.5 transition-all',
                        emailBriefs ? 'bg-accent-green' : 'bg-white/10'
                      )}
                    >
                      <div
                        className={cn(
                          'w-6 h-6 rounded-full bg-white transition-transform',
                          emailBriefs ? 'translate-x-5' : 'translate-x-0'
                        )}
                      />
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={saving}
                    className="touch-target min-h-[48px] w-full rounded-inner bg-white py-3.5 text-sm font-semibold text-background transition-all disabled:opacity-50"
                  >
                    {saving ? 'Saving…' : 'Save Settings'}
                  </button>
                </Card>
              </form>

              <section className="space-y-4">
                <div className="flex items-center gap-2">
                  <Bell size={18} className="text-muted" />
                  <h2 className="text-base font-semibold text-foreground">Notifications</h2>
                </div>

                <Card className="p-5 space-y-3 max-h-[400px] overflow-y-auto">
                  {notifications.length === 0 ? (
                    <p className="text-center py-8 text-sm text-muted-foreground">
                      No notifications.
                    </p>
                  ) : (
                    notifications.map((notif) => (
                      <div
                        key={notif.id}
                        className={cn(
                          'p-4 rounded-inner border transition-all',
                          notif.read_status
                            ? 'bg-transparent border-white/[0.04] text-muted'
                            : 'bg-white/[0.03] border-white/[0.06] text-foreground'
                        )}
                      >
                        <div className="mb-1 flex flex-wrap items-start justify-between gap-2">
                          <span className="font-medium text-sm">{notif.title}</span>
                          {!notif.read_status && (
                            <button
                              onClick={() => markAsRead(notif.id)}
                              className="touch-target flex shrink-0 items-center gap-0.5 text-xs font-semibold text-accent-blue"
                            >
                              <Check size={11} />
                              Read
                            </button>
                          )}
                        </div>
                        <p className="text-xs leading-relaxed text-muted">{notif.message}</p>
                      </div>
                    ))
                  )}
                </Card>
              </section>
            </>
          )}
        </main>
      </PageTransition>
    </AppShell>
  );
}
