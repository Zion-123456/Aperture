export type DataSyncStatusType = 'success' | 'failure' | 'degraded';

export interface DataSyncStatus {
  provider: string;
  domain: string;
  lastSuccessfulSync: Date | null;
  lastAttempt: Date | null;
  status: DataSyncStatusType;
  latency: number | null;
  recordsFetched: number;
  errorMessage?: string;
}

export class DataSyncTracker {
  private static instance: DataSyncTracker | null = null;
  private readonly statuses = new Map<string, DataSyncStatus>();

  private constructor() {}

  static getInstance(): DataSyncTracker {
    if (!DataSyncTracker.instance) {
      DataSyncTracker.instance = new DataSyncTracker();
    }
    return DataSyncTracker.instance;
  }

  static reset(): void {
    DataSyncTracker.instance = null;
  }

  private getKey(provider: string, domain: string): string {
    return `${provider}:${domain}`;
  }

  recordSuccess(provider: string, domain: string, latency: number, recordsFetched: number): void {
    const key = this.getKey(provider, domain);
    const now = new Date();
    
    this.statuses.set(key, {
      provider,
      domain,
      lastSuccessfulSync: now,
      lastAttempt: now,
      status: 'success',
      latency,
      recordsFetched,
    });
  }

  recordFailure(provider: string, domain: string, errorMessage: string, recordsFetched = 0): void {
    const key = this.getKey(provider, domain);
    const now = new Date();
    const existing = this.statuses.get(key);
    
    this.statuses.set(key, {
      provider,
      domain,
      lastSuccessfulSync: existing?.lastSuccessfulSync || null,
      lastAttempt: now,
      status: 'failure',
      latency: null,
      recordsFetched,
      errorMessage,
    });
  }

  recordDegraded(provider: string, domain: string, latency: number, recordsFetched: number, errorMessage: string): void {
    const key = this.getKey(provider, domain);
    const now = new Date();
    
    this.statuses.set(key, {
      provider,
      domain,
      lastSuccessfulSync: now,
      lastAttempt: now,
      status: 'degraded',
      latency,
      recordsFetched,
      errorMessage,
    });
  }

  getStatus(provider: string, domain: string): DataSyncStatus | undefined {
    return this.statuses.get(this.getKey(provider, domain));
  }

  getAllStatuses(): DataSyncStatus[] {
    return Array.from(this.statuses.values());
  }

  getProviderStatuses(provider: string): DataSyncStatus[] {
    return this.getAllStatuses().filter(s => s.provider === provider);
  }

  reset(): void {
    this.statuses.clear();
  }
}
