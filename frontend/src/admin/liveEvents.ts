/**
 * Tiny client-side event bus for live content updates.
 *
 * The API pushes every topic (`catalogue`, `gallery`, `testimonials`) over the **single**
 * `GET /api/catalog/stream` EventSource opened by `startCatalogSync()`. That connection is the only
 * one a tab gets, so pages don't each open their own stream. `catalogStore` re-emits the frames here
 * and the pages/panels subscribe to the topic they care about.
 */
export type LiveTopic = 'catalogue' | 'gallery' | 'testimonials';

const subscribers: Record<LiveTopic, Set<() => void>> = {
  catalogue: new Set(),
  gallery: new Set(),
  testimonials: new Set(),
};

/** Subscribe to a content topic. Returns an unsubscribe function. */
export function subscribeLive(topic: LiveTopic, handler: () => void): () => void {
  subscribers[topic].add(handler);
  return () => {
    subscribers[topic].delete(handler);
  };
}

/** Called by the SSE handler (and by the focus/poll revalidation) when `topic` changed. */
export function emitLive(topic: LiveTopic): void {
  subscribers[topic].forEach((handler) => handler());
}
