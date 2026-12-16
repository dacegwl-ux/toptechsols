import nodemailer from 'nodemailer';
import { config } from '../config.js';
import { logger } from './logger.js';

let transport;

function getTransport() {
  if (!config.smtp.enabled) return null;
  transport ??= nodemailer.createTransport({
    host: config.smtp.host,
    port: config.smtp.port,
    secure: config.smtp.secure,
    auth: config.smtp.user ? { user: config.smtp.user, pass: config.smtp.pass } : undefined,
  });
  return transport;
}

export const mailEnabled = () => config.smtp.enabled;

// Best-effort transactional mail. Failures are logged (without message content) and never thrown.
export async function sendMail({ to, subject, text }) {
  const t = getTransport();
  if (!t || !to?.length) return { sent: false, reason: 'not_configured' };
  try {
    await t.sendMail({ from: config.smtp.from, to, subject, text });
    return { sent: true };
  } catch (err) {
    logger.error('mail_send_failed', { code: err.code ?? 'unknown' });
    return { sent: false, reason: 'send_failed' };
  }
}
