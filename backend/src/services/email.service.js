import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

function createMailer() {
  return nodemailer.createTransport({
    host: env.smtpHost,
    port: env.smtpPort,
    secure: env.smtpPort === 465,
    auth: {
      user: env.smtpUser,
      pass: env.smtpPass,
    },
  });
}

export async function sendMail({ to, subject, html }) {
  if (!env.smtpUser || !env.smtpPass) return;
  const transporter = createMailer();
  await transporter.sendMail({
    from: env.smtpFrom,
    to,
    subject,
    html,
  });
}
