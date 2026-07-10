/**
 * Retry Service
 * Handles retry logic with exponential backoff and rate limit handling
 */
export class RetryService {
  private static readonly DEFAULT_MAX_RETRIES = 3;
  private static readonly DEFAULT_INITIAL_DELAY = 1000; // 1 second
  private static readonly DEFAULT_MAX_DELAY = 30000; // 30 seconds
  private static readonly DEFAULT_BACKOFF_MULTIPLIER = 2;

  /**
   * Execute a function with retry logic
   */
  static async executeWithRetry<T>(
    fn: () => Promise<T>,
    options: RetryOptions = {}
  ): Promise<T> {
    const {
      maxRetries = this.DEFAULT_MAX_RETRIES,
      initialDelay = this.DEFAULT_INITIAL_DELAY,
      maxDelay = this.DEFAULT_MAX_DELAY,
      backoffMultiplier = this.DEFAULT_BACKOFF_MULTIPLIER,
      onRetry,
      shouldRetry,
    } = options;

    let lastError: Error | null = null;
    let delay = initialDelay;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        return await fn();
      } catch (error) {
        lastError = error as Error;
        
        // Check if we should retry
        if (attempt === maxRetries) {
          break;
        }

        if (shouldRetry && !shouldRetry(error as Error, attempt)) {
          break;
        }

        // Wait before retrying
        await this.sleep(delay);

        // Calculate next delay with exponential backoff
        delay = Math.min(delay * backoffMultiplier, maxDelay);

        // Call retry callback
        if (onRetry) {
          onRetry(error as Error, attempt + 1, delay);
        }
      }
    }

    throw lastError || new Error('Retry failed');
  }

  /**
   * Execute with rate limit handling
   */
  static async executeWithRateLimit<T>(
    fn: () => Promise<T>,
    options: RateLimitOptions = {}
  ): Promise<T> {
    const {
      maxRequestsPerSecond = 10,
      maxRequestsPerMinute = 100,
      onRateLimit,
    } = options;

    const now = Date.now();
    const key = fn.toString(); // Use function as key for rate limiting

    // Check per-second limit
    const secondKey = `second:${Math.floor(now / 1000)}`;
    const secondCount = this.getRequestCount(secondKey);
    if (secondCount >= maxRequestsPerSecond) {
      const waitTime = 1000 - (now % 1000);
      
      if (onRateLimit) {
        onRateLimit('second', waitTime);
      }
      
      await this.sleep(waitTime);
    }

    // Check per-minute limit
    const minuteKey = `minute:${Math.floor(now / 60000)}`;
    const minuteCount = this.getRequestCount(minuteKey);
    if (minuteCount >= maxRequestsPerMinute) {
      const waitTime = 60000 - (now % 60000);
      
      if (onRateLimit) {
        onRateLimit('minute', waitTime);
      }
      
      await this.sleep(waitTime);
    }

    // Increment counters
    this.incrementRequestCount(secondKey);
    this.incrementRequestCount(minuteKey);

    try {
      return await fn();
    } catch (error) {
      // Decrement counters on error
      this.decrementRequestCount(secondKey);
      this.decrementRequestCount(minuteKey);
      throw error;
    }
  }

  /**
   * Execute with both retry and rate limit handling
   */
  static async executeWithRetryAndRateLimit<T>(
    fn: () => Promise<T>,
    retryOptions: RetryOptions = {},
    rateLimitOptions: RateLimitOptions = {}
  ): Promise<T> {
    return this.executeWithRetry(
      () => this.executeWithRateLimit(fn, rateLimitOptions),
      retryOptions
    );
  }

  /**
   * Circuit breaker pattern
   */
  static async executeWithCircuitBreaker<T>(
    fn: () => Promise<T>,
    options: CircuitBreakerOptions = {}
  ): Promise<T> {
    const {
      failureThreshold = 5,
      resetTimeout = 60000, // 1 minute
      onOpen,
      onClose,
    } = options;

    const key = fn.toString();
    const state = this.getCircuitBreakerState(key);

    if (state.isOpen) {
      // Check if we should attempt a reset
      if (Date.now() - state.lastFailureTime > resetTimeout) {
        // Attempt to reset
        state.isOpen = false;
        state.failureCount = 0;
        
        if (onClose) {
          onClose();
        }
      } else {
        throw new Error('Circuit breaker is open');
      }
    }

    try {
      const result = await fn();
      
      // Reset failure count on success
      state.failureCount = 0;
      
      return result;
    } catch (error) {
      state.failureCount++;
      state.lastFailureTime = Date.now();

      // Open circuit if threshold reached
      if (state.failureCount >= failureThreshold) {
        state.isOpen = true;
        
        if (onOpen) {
          onOpen();
        }
      }

      throw error;
    }
  }

  private static sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  private static requestCounters: Map<string, number> = new Map();

  private static getRequestCount(key: string): number {
    return this.requestCounters.get(key) || 0;
  }

  private static incrementRequestCount(key: string): void {
    this.requestCounters.set(key, (this.requestCounters.get(key) || 0) + 1);
  }

  private static decrementRequestCount(key: string): void {
    const current = this.requestCounters.get(key) || 0;
    if (current > 0) {
      this.requestCounters.set(key, current - 1);
    }
  }

  private static circuitBreakerStates: Map<string, CircuitBreakerState> = new Map();

  private static getCircuitBreakerState(key: string): CircuitBreakerState {
    if (!this.circuitBreakerStates.has(key)) {
      this.circuitBreakerStates.set(key, {
        isOpen: false,
        failureCount: 0,
        lastFailureTime: 0,
      });
    }
    return this.circuitBreakerStates.get(key)!;
  }

  /**
   * Clear all rate limit counters
   */
  static clearRateLimitCounters(): void {
    this.requestCounters.clear();
  }

  /**
   * Reset all circuit breakers
   */
  static resetCircuitBreakers(): void {
    this.circuitBreakerStates.clear();
  }
}

interface RetryOptions {
  maxRetries?: number;
  initialDelay?: number;
  maxDelay?: number;
  backoffMultiplier?: number;
  onRetry?: (error: Error, attempt: number, delay: number) => void;
  shouldRetry?: (error: Error, attempt: number) => boolean;
}

interface RateLimitOptions {
  maxRequestsPerSecond?: number;
  maxRequestsPerMinute?: number;
  onRateLimit?: (type: 'second' | 'minute', waitTime: number) => void;
}

interface CircuitBreakerOptions {
  failureThreshold?: number;
  resetTimeout?: number;
  onOpen?: () => void;
  onClose?: () => void;
}

interface CircuitBreakerState {
  isOpen: boolean;
  failureCount: number;
  lastFailureTime: number;
}
