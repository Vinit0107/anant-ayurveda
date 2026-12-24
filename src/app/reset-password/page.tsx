'use client';

import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';

function ResetForm() {
  const params = useSearchParams();
  const token = params.get('token') || '';
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (password !== confirm) { setError('Passwords do not match.'); return; }
    setBusy(true);
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      });
      const data = (await res.json().catch(() => ({}))) as { message?: string; error?: string };
      if (!res.ok) setError(data.error || 'Unable to reset password.');
      else setMessage(data.message || 'Password updated.');
    } catch {
      setError('Unable to reset password. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-md mx-auto bg-[#111111] p-8 rounded-2xl border border-white/5">
      <h1 className="text-2xl font-playfair font-bold text-[#1B7A53] mb-2">Set a new password</h1>
      <p className="text-gray-400 text-sm mb-6">Choose a password of at least 8 characters. Other signed-in sessions will be signed out.</p>
      {message && <p role="status" className="mb-4 rounded-lg bg-[#1B7A53]/10 border border-[#1B7A53]/30 p-3 text-sm">{message} <a className="underline" href="/">Sign in</a></p>}
      {error && <p role="alert" className="mb-4 rounded-lg bg-red-500/10 border border-red-500/30 p-3 text-sm text-red-300">{error}</p>}
      <form onSubmit={submit} className="space-y-4">
        <label className="block text-sm text-gray-400" htmlFor="new-password">New password</label>
        <input id="new-password" type="password" required minLength={8} maxLength={128} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-[#1A1A1A] border border-white/10 rounded-lg p-3" />
        <label className="block text-sm text-gray-400" htmlFor="confirm-password">Confirm password</label>
        <input id="confirm-password" type="password" required minLength={8} maxLength={128} autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className="w-full bg-[#1A1A1A] border border-white/10 rounded-lg p-3" />
        <button disabled={busy || !token} className="w-full bg-[#1B7A53] py-3 rounded-xl font-bold uppercase tracking-wider disabled:opacity-50">{busy ? 'Updating…' : 'Update password'}</button>
      </form>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <main className="min-h-screen bg-[#0C0C0C] text-white pt-24 pb-12 px-4">
      <Suspense fallback={<p className="text-center">Loading…</p>}>
        <ResetForm />
      </Suspense>
    </main>
  );
}
