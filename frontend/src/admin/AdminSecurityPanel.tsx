import React, { useState } from 'react';
import { KeyRound, ShieldCheck } from 'lucide-react';
import { changePassword, getAdminUsername } from './adminAuth';
import { PasswordInput } from './PasswordInput';

interface AdminSecurityPanelProps {
  onToast: (message: string) => void;
}

const inputClass =
  'w-full bg-[#FFF8EF]/50 border border-[#EADCCB] rounded-xl px-4 py-3 text-sm text-[#3B2118] focus:outline-none focus:border-[#C89555] focus:ring-2 focus:ring-[#C89555]/20';
const labelClass = 'block text-[11px] font-bold text-[#3B2118] uppercase tracking-wider mb-1.5';

export const AdminSecurityPanel: React.FC<AdminSecurityPanelProps> = ({ onToast }) => {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');

    if (next !== confirm) {
      setError('The new passwords do not match.');
      return;
    }

    setBusy(true);
    const result = await changePassword(current, next);
    setBusy(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    setCurrent('');
    setNext('');
    setConfirm('');
    onToast('Password updated successfully.');
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-serif-heading text-xl font-bold text-[#3B2118]">Security</h2>
        <p className="text-xs text-[#3B2118]/60">
          Signed in as <span className="font-semibold text-[#3B2118]">{getAdminUsername()}</span>
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-[#EADCCB] p-5 sm:p-6 space-y-4 max-w-lg">
        <div className="flex items-center gap-2 mb-1">
          <KeyRound className="w-4 h-4 text-[#C89555]" />
          <h3 className="font-bold text-sm text-[#3B2118]">Change password</h3>
        </div>

        <div>
          <label className={labelClass} htmlFor="admin-current">Current password</label>
          <PasswordInput
            id="admin-current"
            autoComplete="current-password"
            className={inputClass}
            value={current}
            onChange={setCurrent}
            placeholder="Enter current password"
          />
        </div>

        <div>
          <label className={labelClass} htmlFor="admin-new">New password</label>
          <PasswordInput
            id="admin-new"
            autoComplete="new-password"
            className={inputClass}
            value={next}
            onChange={setNext}
            placeholder="At least 8 characters"
          />
        </div>

        <div>
          <label className={labelClass} htmlFor="admin-confirm">Confirm new password</label>
          <PasswordInput
            id="admin-confirm"
            autoComplete="new-password"
            className={inputClass}
            value={confirm}
            onChange={setConfirm}
            placeholder="Repeat the new password"
          />
        </div>

        {error !== '' && (
          <p className="text-xs font-semibold text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={busy}
          className="inline-flex items-center justify-center gap-2 bg-[#3B2118] hover:bg-[#543125] disabled:opacity-60 text-white px-6 py-3 rounded-full font-bold text-sm transition-colors"
        >
          <ShieldCheck className="w-4 h-4" />
          {busy ? 'Updating...' : 'Update password'}
        </button>
      </form>

      <div className="bg-[#FFF8EF] border border-[#EADCCB] rounded-2xl p-5 max-w-lg">
        <h3 className="font-bold text-sm text-[#3B2118] mb-1">How the login is protected</h3>
        <p className="text-[11px] text-[#3B2118]/70 leading-relaxed">
          Passwords are hashed with Argon2 on the FastAPI server and never stored in the browser. Signing
          in returns a short-lived JWT (1 hour) that lives in this tab's
          <code className="mx-1 px-1 rounded bg-white border border-[#EADCCB]">sessionStorage</code>
          and is required for every admin request.
        </p>
        <p className="text-[11px] text-[#3B2118]/70 leading-relaxed mt-2">
          Forgotten passwords are reset by the site owner from the server environment
          (<code className="mx-1 px-1 rounded bg-white border border-[#EADCCB]">ADMIN_USERNAME</code> /
          <code className="mx-1 px-1 rounded bg-white border border-[#EADCCB]">ADMIN_PASSWORD</code>).
        </p>
      </div>
    </div>
  );
};
