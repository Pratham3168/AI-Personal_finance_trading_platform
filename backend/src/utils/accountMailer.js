const nodemailer = require('nodemailer');

let transporter = null;
if (process.env.SMTP_HOST) {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
}

const esc = (s) => String(s || 'there').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

exports.sendResetOtpEmail = async (to, name, otp) => {
  // Development mode (no SMTP set): print the code in the terminal
  if (!transporter) {
    console.log(`\n[DEV MODE] PASSWORD RESET code for ${to}: ${otp}\n`);
    return;
  }
  const safeName = esc(name);
  await transporter.sendMail({
    from: process.env.MAIL_FROM,
    to,
    subject: `${otp} is your password reset code`,
    text: `Hi ${safeName},\n\nYour password reset code is ${otp}.\n\nIt expires in 10 minutes. Never share it with anyone.\n\nIf you did not ask to reset your password, ignore this email. Your password stays the same.`,
    html: `<div style="font-family:Arial,Helvetica,sans-serif;max-width:480px;margin:0 auto;padding:24px;border:1px solid #e5e7eb;border-radius:12px">
      <h2 style="margin:0 0 12px;color:#111827">Reset your password</h2>
      <p style="color:#4b5563;line-height:1.6">Hi ${safeName}, use this code to reset your password:</p>
      <div style="font-size:32px;font-weight:bold;letter-spacing:8px;color:#1d4ed8;background:#f8fafc;border:1px solid #dbeafe;border-radius:10px;padding:18px;text-align:center">${otp}</div>
      <p style="color:#4b5563;line-height:1.6;margin-top:18px">It expires in 10 minutes. Never share it with anyone.</p>
      <p style="color:#9a3412;background:#fff7ed;border-radius:8px;padding:12px;font-size:13px">If you did not ask to reset your password, ignore this email. Your password stays the same.</p>
    </div>`,
  });
};
