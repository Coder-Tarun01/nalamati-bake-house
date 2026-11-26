import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, HelpCircle, Info } from 'lucide-react';
import {
  DialogContext,
  type ConfirmDialogOptions,
  type DialogApi,
  type DialogTone,
  type MessageDialogOptions,
} from './dialogContext';

interface PendingConfirm {
  kind: 'confirm';
  options: ConfirmDialogOptions;
  resolve: (accepted: boolean) => void;
}

interface PendingMessage {
  kind: 'message';
  options: MessageDialogOptions;
  resolve: () => void;
}

type PendingDialog = PendingConfirm | PendingMessage;

const TONE_ICON: Record<DialogTone, React.ComponentType<{ className?: string }>> = {
  default: HelpCircle,
  warning: AlertTriangle,
  danger: AlertTriangle,
};

const BUTTON_BASE =
  'w-full sm:w-auto px-5 py-3 rounded-full font-bold text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C89555] focus-visible:ring-offset-1';

/**
 * Replaces the browser's grey `confirm()` / `alert()` chrome with a dialog that matches
 * the bakery styling (and the chocolate theme). Wrap the app once and use `useDialog()`.
 */
export const DialogProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [pending, setPending] = useState<PendingDialog | null>(null);
  const pendingRef = useRef<PendingDialog | null>(null);
  const confirmButtonRef = useRef<HTMLButtonElement | null>(null);
  const cancelButtonRef = useRef<HTMLButtonElement | null>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    pendingRef.current = pending;
  }, [pending]);

  const confirm = useCallback((options: ConfirmDialogOptions) => {
    restoreFocusRef.current = document.activeElement as HTMLElement | null;
    return new Promise<boolean>((resolve) => {
      setPending({ kind: 'confirm', options, resolve });
    });
  }, []);

  const message = useCallback((options: MessageDialogOptions) => {
    restoreFocusRef.current = document.activeElement as HTMLElement | null;
    return new Promise<void>((resolve) => {
      setPending({ kind: 'message', options, resolve });
    });
  }, []);

  const settle = useCallback((accepted: boolean) => {
    const current = pendingRef.current;
    setPending(null);
    if (!current) return;
    if (current.kind === 'confirm') current.resolve(accepted);
    else current.resolve();
    restoreFocusRef.current?.focus?.();
  }, []);

  const api = useMemo<DialogApi>(() => ({ confirm, message }), [confirm, message]);

  const tone: DialogTone = pending?.options.tone ?? 'default';
  const isDanger = tone === 'danger';

  // Escape closes, background scroll is locked while open, and focus starts on the safe
  // button (Cancel for destructive actions).
  useEffect(() => {
    if (!pending) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      const target = isDanger ? cancelButtonRef.current : confirmButtonRef.current;
      (target ?? confirmButtonRef.current ?? cancelButtonRef.current)?.focus();
    }, 40);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        settle(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [pending, isDanger, settle]);

  const Icon = pending?.kind === 'message' ? Info : TONE_ICON[tone];

  return (
    <DialogContext.Provider value={api}>
      {children}
      {pending && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 sm:p-6">
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-xs animate-dialog-backdrop"
            onClick={() => settle(false)}
            aria-hidden="true"
          />

          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="bk-dialog-title"
            aria-describedby={pending.options.message ? 'bk-dialog-message' : undefined}
            className="relative w-full max-w-md max-h-[85vh] overflow-y-auto rounded-3xl bg-[#FFF8EF] border border-[#EADCCB] shadow-2xl p-6 sm:p-7 animate-dialog-panel"
          >
            <div className="flex items-start gap-4">
              <div
                className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                  isDanger ? 'bg-[#751F2B]/10 text-[#751F2B]' : 'bg-[#C89555]/20 text-[#B8843F]'
                }`}
              >
                <Icon className="w-5 h-5" />
              </div>

              <div className="min-w-0 flex-1">
                <h2
                  id="bk-dialog-title"
                  className="font-serif-heading text-lg sm:text-xl font-bold text-[#3B2118] leading-tight"
                >
                  {pending.options.title}
                </h2>
                {pending.options.message && (
                  <div
                    id="bk-dialog-message"
                    className="mt-1.5 text-sm text-[#3B2118]/75 leading-relaxed"
                  >
                    {pending.options.message}
                  </div>
                )}
              </div>
            </div>

            <div className="mt-6 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
              {pending.kind === 'confirm' ? (
                <>
                  <button
                    ref={cancelButtonRef}
                    type="button"
                    onClick={() => settle(false)}
                    className={`${BUTTON_BASE} font-semibold text-[#3B2118] bg-[#FFF8EF] border border-[#EADCCB] hover:bg-[#EADCCB]/60`}
                  >
                    {pending.options.cancelLabel ?? 'Cancel'}
                  </button>
                  <button
                    ref={confirmButtonRef}
                    type="button"
                    onClick={() => settle(true)}
                    className={`${BUTTON_BASE} text-white shadow-sm ${
                      isDanger ? 'bg-[#751F2B] hover:bg-[#5C1620]' : 'bg-[#3B2118] hover:bg-[#543125]'
                    }`}
                  >
                    {pending.options.confirmLabel ?? 'Confirm'}
                  </button>
                </>
              ) : (
                <button
                  ref={confirmButtonRef}
                  type="button"
                  onClick={() => settle(true)}
                  className={`${BUTTON_BASE} bg-[#3B2118] hover:bg-[#543125] text-white shadow-sm`}
                >
                  {pending.options.closeLabel ?? 'Got it'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </DialogContext.Provider>
  );
};
