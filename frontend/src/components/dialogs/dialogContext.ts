import { createContext } from 'react';
import type { ReactNode } from 'react';

export type DialogTone = 'default' | 'danger' | 'warning';

export interface ConfirmDialogOptions {
  /** Short, action-oriented heading — e.g. "Delete this product?" */
  title: string;
  /** Optional supporting line. Plain text or JSX (e.g. an item name in bold). */
  message?: ReactNode;
  tone?: DialogTone;
  confirmLabel?: string;
  cancelLabel?: string;
}

export interface MessageDialogOptions {
  title: string;
  message?: ReactNode;
  tone?: DialogTone;
  closeLabel?: string;
}

export interface DialogApi {
  /** Themed replacement for `window.confirm()`. Resolves `true` when confirmed. */
  confirm: (options: ConfirmDialogOptions) => Promise<boolean>;
  /** Themed replacement for `window.alert()`. Resolves once dismissed. */
  message: (options: MessageDialogOptions) => Promise<void>;
}

export const DialogContext = createContext<DialogApi | null>(null);
