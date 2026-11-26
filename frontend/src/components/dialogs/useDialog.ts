import { useContext } from 'react';
import { DialogContext, type DialogApi } from './dialogContext';

/**
 * Access the themed confirm/message dialogs.
 *
 *   const { confirm } = useDialog();
 *   if (!(await confirm({ title: 'Delete this item?', tone: 'danger' }))) return;
 */
export function useDialog(): DialogApi {
  const api = useContext(DialogContext);
  if (!api) {
    throw new Error('useDialog must be used inside <DialogProvider>.');
  }
  return api;
}
