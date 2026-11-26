import { useSyncExternalStore } from 'react';
import { getCatalog, subscribeCatalog } from './catalogStore';

/** Live view of the catalogue (products + categories) for both admin and public pages. */
export function useCatalog() {
  return useSyncExternalStore(subscribeCatalog, getCatalog, getCatalog);
}
