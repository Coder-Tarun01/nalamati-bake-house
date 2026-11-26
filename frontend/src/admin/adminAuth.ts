import { api, clearSession, getSessionUsername, hasSession } from './api';

/**
 * Admin session helpers.
 *
 * Authentication is handled by the FastAPI backend (argon2 hash + JWT). The access
 * token is kept in `sessionStorage`, so closing the tab signs the user out.
 */

export type AuthResult = { ok: true } | { ok: false; error: string };

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.';
}

export async function signIn(username: string, password: string): Promise<AuthResult> {
  if (!username.trim() || !password) {
    return { ok: false, error: 'Enter your username and password.' };
  }
  try {
    await api.login(username.trim(), password);
    return { ok: true };
  } catch (error) {
    return { ok: false, error: messageOf(error) };
  }
}

export function signOut(): void {
  clearSession();
}

export function isSignedIn(): boolean {
  return hasSession();
}

export function getAdminUsername(): string {
  return getSessionUsername() ?? 'admin';
}

/** Confirms the stored token is still accepted by the server. */
export async function verifySession(): Promise<boolean> {
  if (!hasSession()) return false;
  try {
    await api.me();
    return true;
  } catch {
    clearSession();
    return false;
  }
}

export async function changePassword(
  currentPassword: string,
  newPassword: string
): Promise<AuthResult> {
  if (newPassword.length < 8) {
    return { ok: false, error: 'New password must be at least 8 characters.' };
  }
  if (newPassword === currentPassword) {
    return { ok: false, error: 'Choose a password different from the current one.' };
  }
  try {
    await api.changePassword(currentPassword, newPassword);
    return { ok: true };
  } catch (error) {
    return { ok: false, error: messageOf(error) };
  }
}
