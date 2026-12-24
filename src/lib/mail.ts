import nodemailer from 'nodemailer';

/**
 * Transactional email.
 *
 * Preferred: Gmail SMTP (no custom domain needed). Set SMTP_HOST
 * (smtp.gmail.com), SMTP_PORT (465), SMTP_USER (the Gmail address) and
 * SMTP_PASS (a Gmail App Password, NOT the account password).
 * MAIL_FROM is optional with SMTP and defaults to SMTP_USER.
 *
 * Fallback: Resend HTTP API when RESEND_API_KEY and MAIL_FROM are set
 * (requires a verified sender domain in Resend).
 *
 * Returns false when nothing is configured or sending fails, so callers
 * can respond generically without leaking account state. Failures are
 * logged without recipient addresses or other personal data.
 */
export async function sendMail(to: string, subject: string, html: string): Promise<boolean> {
  const smtpHost = process.env.SMTP_HOST;
  const smtpUser = process.env.SMTP_USER;
  // Gmail App Passwords are displayed in groups separated by spaces;
  // accept them pasted either way.
  const smtpPass = process.env.SMTP_PASS?.replace(/\s+/g, '');
  const from = process.env.MAIL_FROM || smtpUser;

  if (smtpHost && smtpUser && smtpPass && from) {
    const port = Number(process.env.SMTP_PORT || 465);
    try {
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port,
        secure: port === 465,
        auth: { user: smtpUser, pass: smtpPass },
      });
      await transporter.sendMail({ from, to, subject, html });
      return true;
    } catch {
      console.error('[mail] SMTP send failed');
      return false;
    }
  }

  const resendKey = process.env.RESEND_API_KEY;
  if (resendKey && process.env.MAIL_FROM) {
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from: process.env.MAIL_FROM, to: [to], subject, html }),
      });
      if (!res.ok) console.error('[mail] Resend send failed');
      return res.ok;
    } catch {
      console.error('[mail] Resend send failed');
      return false;
    }
  }

  console.error('[mail] No email provider configured');
  return false;
}

export function appUrl(): string {
  return (process.env.NEXTAUTH_URL || 'https://anant-ayurveda.vercel.app').replace(/\/$/, '');
}
