const bcrypt = require('bcryptjs');
const { User } = require('../models');
const asyncHandler = require('../utils/asyncHandler');
const { signToken, setAuthCookie } = require('../utils/token');
const { sendResetOtpEmail } = require('../utils/accountMailer');
const { generateOtp, hashOtp, safeEqual, OTP_TTL_MS, RESEND_COOLDOWN_MS, MAX_ATTEMPTS } = require('../utils/otp');

const httpError = (status, message) => Object.assign(new Error(message), { status });

// A reset code is hashed with a "reset:" prefix, so a signup/verification code can never be used to reset a password
const resetHash = (otp) => hashOtp(`reset:${otp}`);

// Same answer whether or not the email exists (prevents guessing who has an account)
const FORGOT_MESSAGE = 'If that email is registered, a reset code has been sent.';

// PUT /api/auth/profile   body: { fullName?, phone? }   (email cannot be changed here)
exports.updateProfile = asyncHandler(async (req, res) => {
  const { fullName, phone } = req.body;
  if (fullName === undefined && phone === undefined) throw httpError(422, 'Send fullName and/or phone');

  const values = {};
  if (fullName !== undefined) values.fullName = fullName;
  if (phone !== undefined && phone !== req.user.phone) {
    const other = await User.findOne({ where: { phone } });
    if (other && other.id !== req.user.id) throw httpError(409, 'Phone number is already registered');
    values.phone = phone;
  }
  if (Object.keys(values).length) await req.user.update(values);
  res.json({ success: true, message: 'Profile updated', data: { user: req.user.toSafeJSON() } });
});

// POST /api/auth/change-password   body: { currentPassword, newPassword }   (logged in)
exports.changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  // 400, not 401: a 401 would make most frontends think the user was logged out
  if (!(await bcrypt.compare(currentPassword, req.user.passwordHash))) throw httpError(400, 'Current password is incorrect');
  if (currentPassword === newPassword) throw httpError(422, 'New password must be different from the current one');

  const passwordHash = await bcrypt.hash(newPassword, 12);
  await req.user.update({ passwordHash });

  // Every other session is signed out (their tokens no longer match). This device gets a fresh token.
  const token = signToken(req.user.id, passwordHash);
  setAuthCookie(res, token);
  res.json({ success: true, message: 'Password changed. Other devices have been signed out.', data: { token } });
});

// POST /api/auth/forgot-password   body: { email }
exports.forgotPassword = asyncHandler(async (req, res) => {
  const user = await User.findOne({ where: { email: req.body.email } });
  if (user && user.isVerified) {
    const cooling = user.lastOtpSentAt && Date.now() - new Date(user.lastOtpSentAt).getTime() < RESEND_COOLDOWN_MS;
    if (!cooling) {
      const otp = generateOtp();
      await user.update({
        otpHash: resetHash(otp),
        otpExpiresAt: new Date(Date.now() + OTP_TTL_MS),
        otpAttempts: 0,
        lastOtpSentAt: new Date(),
      });
      try { await sendResetOtpEmail(user.email, user.fullName, otp); }
      catch (e) { console.error('reset email failed:', e.message); }
    }
  }
  res.json({ success: true, message: FORGOT_MESSAGE });
});

// POST /api/auth/reset-password   body: { email, otp, newPassword }
exports.resetPassword = asyncHandler(async (req, res) => {
  const { email, otp, newPassword } = req.body;
  const invalid = () => httpError(400, 'Invalid or expired code');

  const user = await User.findOne({ where: { email } });
  if (!user || !user.isVerified || !user.otpHash || !user.otpExpiresAt) throw invalid();
  if (new Date(user.otpExpiresAt) < new Date()) throw invalid();
  if (user.otpAttempts >= MAX_ATTEMPTS) throw httpError(429, 'Too many wrong attempts. Please request a new code.');

  if (!safeEqual(resetHash(otp), user.otpHash)) {
    await user.increment('otpAttempts');
    throw invalid();
  }

  const passwordHash = await bcrypt.hash(newPassword, 12);
  await user.update({ passwordHash, otpHash: null, otpExpiresAt: null, otpAttempts: 0 });
  res.json({ success: true, message: 'Password reset. Please log in with your new password.' });
});
