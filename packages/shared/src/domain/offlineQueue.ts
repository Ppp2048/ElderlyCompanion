import type { OfflineQueueItem } from '../types';

export interface QueueState<TPayload = unknown> {
  items: OfflineQueueItem<TPayload>[];
}

export function enqueue<TPayload>(
  state: QueueState<TPayload>,
  item: OfflineQueueItem<TPayload>
): QueueState<TPayload> {
  return {
    items: [...state.items, item]
  };
}

export function markAttempt<TPayload>(
  state: QueueState<TPayload>,
  itemId: string,
  timestamp: string
): QueueState<TPayload> {
  return {
    items: state.items.map((item) =>
      item.id === itemId
        ? {
            ...item,
            retryCount: item.retryCount + 1,
            lastAttemptAt: timestamp
          }
        : item
    )
  };
}

export function removeQueuedItem<TPayload>(state: QueueState<TPayload>, itemId: string): QueueState<TPayload> {
  return {
    items: state.items.filter((item) => item.id !== itemId)
  };
}

export function nextRetryDelayMs(retryCount: number): number {
  const baseDelay = 2_000;
  return Math.min(baseDelay * 2 ** retryCount, 60_000);
}
