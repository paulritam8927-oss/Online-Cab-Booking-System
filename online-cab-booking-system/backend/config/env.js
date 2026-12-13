const path = require('path');
const dotenv = require('dotenv');

dotenv.config({
  path: path.resolve(__dirname, '../.env'),
  override: !process.env.DATABASE_URL,
});

const rawClientUrls = process.env.CLIENT_URL || 'http://localhost:5173';
const clientUrls = rawClientUrls
  .split(',')
  .map((u) => u.trim())
  .filter(Boolean);

const config = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  clientUrl: clientUrls.length === 1 ? clientUrls[0] : clientUrls,
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET || 'dev_fallback_secret_change_in_production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  otpExpiryMinutes: Number(process.env.OTP_EXPIRY_MINUTES) || 5,
  otpMaxAttempts: Number(process.env.OTP_MAX_ATTEMPTS) || 5,
  otpResendCooldownSeconds: Number(process.env.OTP_RESEND_COOLDOWN_SECONDS) || 30,
  otpDebugResponse:
    process.env.OTP_DEBUG_RESPONSE === 'true' ||
    (process.env.OTP_DEBUG_RESPONSE !== 'false' &&
      (process.env.NODE_ENV || 'development') !== 'production'),
  brevoApiKey: (process.env.BREVO_API_KEY || '').trim(),
  brevoSenderEmail: (process.env.BREVO_SENDER_EMAIL || '').trim(),
  brevoSenderName: (process.env.BREVO_SENDER_NAME || 'SwiftCab').trim(),
};

module.exports = config;
