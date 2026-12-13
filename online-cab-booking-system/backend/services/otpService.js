const crypto = require('crypto');
const { AppError } = require('../middleware/errorMiddleware');

const hashOtp = (otp) =>
  crypto.createHash('sha256').update(String(otp)).digest('hex');

const safeCompareHex = (a, b) => {
  const bufA = Buffer.from(a, 'hex');
  const bufB = Buffer.from(b, 'hex');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
};

const createOtpService = ({
  expiryMinutes = 5,
  maxAttempts = 5,
  resendCooldownSeconds = 30,
  now = () => Date.now(),
} = {}) => {
  const store = new Map();

  const normalizeKey = (email) => String(email || '').trim().toLowerCase();

  return {
    issueOtp(email, metadata = null) {
      const key = normalizeKey(email);
      const currentTime = now();
      const existing = store.get(key);

      if (existing && existing.resendAvailableAt > currentTime) {
        const waitSeconds = Math.ceil((existing.resendAvailableAt - currentTime) / 1000);
        throw new AppError(
          `Please wait ${waitSeconds} second(s) before requesting a new OTP.`,
          429
        );
      }

      const code = String(crypto.randomInt(100000, 1000000));
      const expiresInSeconds = expiryMinutes * 60;
      const record = {
        hash: hashOtp(code),
        expiresAt: currentTime + expiresInSeconds * 1000,
        resendAvailableAt: currentTime + resendCooldownSeconds * 1000,
        attempts: 0,
        metadata,
      };

      store.set(key, record);

      return {
        code,
        expiresInSeconds,
        resendInSeconds: resendCooldownSeconds,
      };
    },

    verifyOtp(email, otp) {
      const key = normalizeKey(email);
      const record = store.get(key);

      if (!record) {
        throw new AppError('No OTP found for this email. Please request a new OTP.', 400);
      }

      if (now() > record.expiresAt) {
        store.delete(key);
        throw new AppError('OTP has expired. Please request a new OTP.', 400);
      }

      if (record.attempts >= maxAttempts) {
        store.delete(key);
        throw new AppError(
          'Too many invalid OTP attempts. Please request a new OTP.',
          429
        );
      }

      const submittedHash = hashOtp(String(otp).trim());
      if (!safeCompareHex(submittedHash, record.hash)) {
        record.attempts += 1;
        const remaining = maxAttempts - record.attempts;
        if (remaining <= 0) {
          store.delete(key);
          throw new AppError(
            'Too many invalid OTP attempts. Please request a new OTP.',
            429
          );
        }
        throw new AppError(
          `Invalid OTP. ${remaining} attempt(s) remaining.`,
          401
        );
      }

      store.delete(key);
      return true;
    },

    verifyOtpWithMetadata(email, otp) {
      const key = normalizeKey(email);
      const record = store.get(key);

      if (!record) {
        throw new AppError('No OTP found for this email. Please request a new OTP.', 400);
      }

      if (now() > record.expiresAt) {
        store.delete(key);
        throw new AppError('OTP has expired. Please request a new OTP.', 400);
      }

      if (record.attempts >= maxAttempts) {
        store.delete(key);
        throw new AppError(
          'Too many invalid OTP attempts. Please request a new OTP.',
          429
        );
      }

      const submittedHash = hashOtp(String(otp).trim());
      if (!safeCompareHex(submittedHash, record.hash)) {
        record.attempts += 1;
        const remaining = maxAttempts - record.attempts;
        if (remaining <= 0) {
          store.delete(key);
          throw new AppError(
            'Too many invalid OTP attempts. Please request a new OTP.',
            429
          );
        }
        throw new AppError(
          `Invalid OTP. ${remaining} attempt(s) remaining.`,
          401
        );
      }

      const metadata = record.metadata;
      store.delete(key);
      return metadata;
    },

    clearOtp(email) {
      store.delete(normalizeKey(email));
    },
  };
};

module.exports = {
  createOtpService,
};
