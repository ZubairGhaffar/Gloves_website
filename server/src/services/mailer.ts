import crypto from 'crypto';
import nodemailer from 'nodemailer';
import { updateDb } from '../config/database';

interface EmailPayload {
  to: string;
  subject: string;
  text: string;
}

export async function sendNotificationEmail(payload: EmailPayload): Promise<{ mode: 'smtp' | 'logged' }> {
  const host = process.env.SMTP_HOST?.trim();
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  const port = Number(process.env.SMTP_PORT || 587);
  const from = process.env.SMTP_FROM?.trim() || 'no-reply@zenthent.com';

  let mode: 'smtp' | 'logged' = 'logged';

  if (host && user && pass) {
    try {
      const transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: { user, pass },
      });
      await transporter.sendMail({
        from,
        to: payload.to,
        subject: payload.subject,
        text: payload.text,
      });
      mode = 'smtp';
    } catch {
      // Gracefully record in outbox if SMTP delivery fails so the inquiry itself is never lost
      mode = 'logged';
    }
  }

  updateDb((db) => {
    db.outbox.unshift({
      id: crypto.randomUUID(),
      to: payload.to,
      subject: payload.subject,
      preview: payload.text.slice(0, 220),
      mode,
      createdAt: new Date().toISOString(),
    });
    if (db.outbox.length > 200) {
      db.outbox.length = 200;
    }
  });

  return { mode };
}
