import nodemailer from 'nodemailer';

const host = process.env.SMTP_HOST || 'localhost';
const port = Number(process.env.SMTP_PORT || '1025');
const user = process.env.SMTP_USER || '';
const pass = process.env.SMTP_PASS || '';
const from = process.env.MAIL_FROM || 'no-reply@example.com';

const transporter = nodemailer.createTransport({
  host,
  port,
  secure: false,
  auth: user || pass ? { user, pass } : undefined,
});

export async function sendActivationEmail(to: string, activationUrl: string) {
  const info = await transporter.sendMail({
    from,
    to,
    subject: 'Activate your account',
    text: `Activate your account: ${activationUrl}`,
    html: `<p>Activate your account: <a href="${activationUrl}">${activationUrl}</a></p>`,
  });
  return info;
}
