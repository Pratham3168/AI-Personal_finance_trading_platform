const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const COOKIE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

// Short fingerprint of the current password hash. When the password changes, old tokens stop matching.
const pwVersion = (passwordHash) => crypto.createHash('sha256').update(String(passwordHash)).digest('hex').slice(0, 12);
exports.pwVersion = pwVersion;

exports.signToken = (userId, passwordHash) =>
  jwt.sign({ sub: userId, ...(passwordHash ? { pv: pwVersion(passwordHash) } : {}) }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    jwtid: crypto.randomUUID(),
  });

exports.setAuthCookie = (res, token) => {
  res.cookie('token', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: COOKIE_MAX_AGE_MS,
  });
};

exports.clearAuthCookie = (res) => res.clearCookie('token');
