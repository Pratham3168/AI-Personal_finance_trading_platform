const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const protect = require('../middleware/auth');
const c = require('../controllers/authController');
const a = require('../controllers/accountController');

const email = body('email').trim().toLowerCase().isEmail().withMessage('Valid email is required');
const phone = (optional = false) => {
  const chain = body('phone');
  return (optional ? chain.optional() : chain).trim().matches(/^\+?[0-9]{10,15}$/).withMessage('Phone must be 10-15 digits (optional + prefix)');
};
// One password rule for signup, change and reset
const strongPassword = (field) =>
  body(field)
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
    .matches(/[a-z]/).withMessage('Password needs a lowercase letter')
    .matches(/[A-Z]/).withMessage('Password needs an uppercase letter')
    .matches(/[0-9]/).withMessage('Password needs a number');
const otpField = body('otp').trim().matches(/^\d{6}$/).withMessage('OTP must be 6 digits');

router.post(
  '/signup',
  [
    body('fullName').trim().isLength({ min: 2, max: 100 }).withMessage('Full name must be 2-100 characters'),
    email,
    phone(),
    strongPassword('password'),
  ],
  validate,
  c.signup
);

router.post('/verify-otp', [email, otpField], validate, c.verifyOtp);
router.post('/resend-otp', [email], validate, c.resendOtp);

router.post(
  '/login',
  [email, body('password').notEmpty().withMessage('Password is required')],
  validate,
  c.login
);

router.post('/logout', protect, c.logout);
router.get('/me', protect, c.me);

// ---- profile and password ----
router.put(
  '/profile',
  protect,
  [body('fullName').optional().trim().isLength({ min: 2, max: 100 }).withMessage('Full name must be 2-100 characters'), phone(true)],
  validate,
  a.updateProfile
);
router.post(
  '/change-password',
  protect,
  [body('currentPassword').notEmpty().withMessage('Current password is required'), strongPassword('newPassword')],
  validate,
  a.changePassword
);
router.post('/forgot-password', [email], validate, a.forgotPassword);
router.post('/reset-password', [email, otpField, strongPassword('newPassword')], validate, a.resetPassword);

module.exports = router;
