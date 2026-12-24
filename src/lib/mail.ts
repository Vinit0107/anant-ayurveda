/**
 * Transactional email via Resend HTTP API (no extra dependency).
 * Requires RESEND_API_KEY and MAIL_FROM env vars. Returns false when not
 * configured so callers can respond generically without leaking account state.
 */
export async function sendMail(to: string, subject: string, html: string): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.MAIL_FROM;
  if (!key || !from) return false;
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, to: [to], subject, html }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export function appUrl(): string {
  return (process.env.NEXTAUTH_URL || 'https://anant-ayurveda.vercel.app').replace(/\/$/, '');
}
