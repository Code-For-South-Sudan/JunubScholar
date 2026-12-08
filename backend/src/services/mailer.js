import { env } from '../config/env.js';

export async function sendPasswordResetEmail(email, token) {
  if (!env.resendApiKey || !env.emailFrom || !env.passwordResetUrl) {
    console.warn('[email] Password reset mail is not configured; no message was sent.');
    return false;
  }
  const link = new URL(env.passwordResetUrl);
  link.searchParams.set('token', token);
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.resendApiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env.emailFrom,
      to: [email],
      subject: 'Reset your JunubScholar password',
      html: `<p>Use the link below to choose a new password for your JunubScholar account.</p><p><a href="${link.toString()}">Reset your password</a></p><p>If you did not request this, you can ignore this message.</p>`,
    }),
  });
  if (!response.ok) throw new Error(`Email provider returned ${response.status}.`);
  return true;
}
