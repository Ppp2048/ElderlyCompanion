import { enqueue, markAttempt, nextRetryDelayMs, removeQueuedItem } from '@elderly-companion/shared/domain/offlineQueue';
import type { OfflineQueueItem } from '@elderly-companion/shared/types';

export interface OfflineSyncAdapter {
  send(item: OfflineQueueItem): Promise<void>;
}

export class OfflineSyncQueue {
  private items: OfflineQueueItem[] = [];

  constructor(private readonly adapter: OfflineSyncAdapter) {}

  list() {
    return [...this.items];
  }

  push(item: OfflineQueueItem) {
    this.items = enqueue({ items: this.items }, item).items;
  }

  async flush() {
    for (const item of [...this.items]) {
      try {
        this.items = markAttempt({ items: this.items }, item.id, new Date().toISOString()).items;
        await this.adapter.send(item);
        this.items = removeQueuedItem({ items: this.items }, item.id).items;
      } catch (_error) {
        await new Promise((resolve) => setTimeout(resolve, nextRetryDelayMs(item.retryCount)));
      }
    }
  }
}
