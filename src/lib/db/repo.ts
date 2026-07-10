import { localDb } from './localDb';
import { supabase, isSupabaseConfigured } from './supabase';
import {
  UserProfile,
  Asset,
  DailyBrief,
  LensOutput,
  Recommendation,
  AuditLog,
  Feedback,
  Notification
} from '@/types/database';

export const repo = {
  // Profiles
  async getProfile(userId: string): Promise<UserProfile | null> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('user_id', userId)
        .single();
      if (error) return null;
      return data;
    }
    return localDb.getProfile(userId);
  },

  async saveProfile(profile: UserProfile): Promise<void> {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase
        .from('user_profiles')
        .upsert(profile);
      if (error) throw error;
      return;
    }
    return localDb.saveProfile(profile);
  },

  // Assets
  async getAssets(): Promise<Asset[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from('assets').select('*');
      if (error) return [];
      return data;
    }
    return localDb.getAssets();
  },

  async saveAsset(asset: Asset): Promise<void> {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('assets').upsert(asset);
      if (error) throw error;
      return;
    }
    return localDb.saveAsset(asset);
  },

  // Briefs
  async getDailyBriefs(): Promise<DailyBrief[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('daily_briefs')
        .select('*')
        .order('date', { ascending: false });
      if (error) return [];
      return data;
    }
    const briefs = localDb.getDailyBriefs();
    return briefs.sort((a, b) => b.date.localeCompare(a.date));
  },

  async getDailyBrief(id: string): Promise<DailyBrief | null> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('daily_briefs')
        .select('*')
        .eq('id', id)
        .single();
      if (error) return null;
      return data;
    }
    return localDb.getDailyBrief(id);
  },

  async saveDailyBrief(brief: DailyBrief): Promise<void> {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('daily_briefs').upsert(brief);
      if (error) throw error;
      return;
    }
    return localDb.saveDailyBrief(brief);
  },

  // Lens Outputs
  async getLensOutputs(briefId: string): Promise<LensOutput[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('lens_outputs')
        .select('*')
        .eq('brief_id', briefId);
      if (error) return [];
      return data;
    }
    return localDb.getLensOutputs(briefId);
  },

  async saveLensOutputs(outputs: LensOutput[]): Promise<void> {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('lens_outputs').upsert(outputs);
      if (error) throw error;
      return;
    }
    return localDb.saveLensOutputs(outputs);
  },

  // Recommendations
  async getRecommendations(briefId: string): Promise<Recommendation[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('recommendations')
        .select('*')
        .eq('brief_id', briefId);
      if (error) return [];
      return data;
    }
    return localDb.getRecommendations(briefId);
  },

  async saveRecommendations(recs: Recommendation[]): Promise<void> {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('recommendations').upsert(recs);
      if (error) throw error;
      return;
    }
    return localDb.saveRecommendations(recs);
  },

  // Audit Logs
  async getAuditLogs(): Promise<AuditLog[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('audit_logs')
        .select('*')
        .order('timestamp', { ascending: false });
      if (error) return [];
      return data;
    }
    return localDb.getAuditLogs();
  },

  async saveAuditLog(log: AuditLog): Promise<void> {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('audit_logs').upsert(log);
      if (error) throw error;
      return;
    }
    return localDb.saveAuditLog(log);
  },

  async updateAuditLog(id: string, updates: Partial<AuditLog>): Promise<void> {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase
        .from('audit_logs')
        .update(updates)
        .eq('id', id);
      if (error) throw error;
      return;
    }
    return localDb.updateAuditLog(id, updates);
  },

  // Feedback
  async getFeedback(): Promise<Feedback[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('feedback')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) return [];
      return data;
    }
    return localDb.getFeedback();
  },

  async saveFeedback(fb: Feedback): Promise<void> {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('feedback').upsert(fb);
      if (error) throw error;
      return;
    }
    return localDb.saveFeedback(fb);
  },

  // Notifications
  async getNotifications(userId: string): Promise<Notification[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });
      if (error) return [];
      return data;
    }
    return localDb.getNotifications(userId);
  },

  async addNotification(n: Notification): Promise<void> {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('notifications').insert(n);
      if (error) throw error;
      return;
    }
    return localDb.addNotification(n);
  },

  async markNotificationRead(id: string): Promise<void> {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase
        .from('notifications')
        .update({ read_status: true })
        .eq('id', id);
      if (error) throw error;
      return;
    }
    return localDb.markNotificationRead(id);
  },

  // Watchlists
  async getWatchlist(userId: string): Promise<string[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('watchlists')
        .select('asset_id')
        .eq('user_id', userId);
      if (error) return [];
      return data.map(w => w.asset_id);
    }
    return localDb.getWatchlist(userId);
  },

  async addToWatchlist(userId: string, ticker: string): Promise<void> {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase
        .from('watchlists')
        .insert({ user_id: userId, asset_id: ticker });
      if (error) throw error;
      return;
    }
    return localDb.addToWatchlist(userId, ticker);
  },

  async removeFromWatchlist(userId: string, ticker: string): Promise<void> {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase
        .from('watchlists')
        .delete()
        .eq('user_id', userId)
        .eq('asset_id', ticker);
      if (error) throw error;
      return;
    }
    return localDb.removeFromWatchlist(userId, ticker);
  }
};
export default repo;
