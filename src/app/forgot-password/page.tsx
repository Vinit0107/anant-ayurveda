'use client';

import { useState } from 'react';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json().catch(() => ({}))) as { message?: string };
      setMessage(data.message || 'If an account exists for that email, a password reset link has been sent.');
    } catch {
      setMessage('If an account exists for that email, a password reset link has been sent.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#0C0C0C] text-white pt-24 pb-12 px-4">
      <div className="max-w-md mx-auto bg-[#111111] p-8 rounded-2xl border border-white/5">
        <h1 className="text-2xl font-playfair font-bold text-[#1B7A53] mb-2">Forgot password</h1>
        <p className="text-gray-400 text-sm mb-6">Enter your account email and we will send a secure reset link valid for 1 hour.</p>
        {message && <p role="status" className="mb-4 rounded-lg bg-[#1B7A53]/10 border border-[#1B7A53]/30 p-3 text-sm">{message}</p>}
        <form onSubmit={submit} className="space-y-4">
          <label className="block text-sm text-gray-400" htmlFor="forgot-email">Email address</label>
          <input id="forgot-email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full bg-[#1A1A1A] border border-white/10 rounded-lg p-3" placeholder="name@example.com" />
          <button disabled={busy} className="w-full bg-[#1B7A53] py-3 rounded-xl font-bold uppercase tracking-wider disabled:opacity-50">{busy ? 'Sending…' : 'Send reset link'}</button>
        </form>
        <a href="/" className="block text-center text-sm text-gray-400 mt-6 hover:underline">Back to store</a>
      </div>
    </main>
  );
}
