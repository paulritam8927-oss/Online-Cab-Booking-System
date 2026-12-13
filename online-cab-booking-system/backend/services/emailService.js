const config = require('../config/env');
const { AppError } = require('../middleware/errorMiddleware');

const BREVO_SMTP_URL = 'https://api.brevo.com/v3/smtp/email';

const escapeHtml = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const buildOtpEmailHtml = ({ name, otp, expiryMinutes }) => `
  <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; color: #0f172a;">
    <h2 style="margin: 0 0 8px; font-size: 20px; color: #0f172a;">SwiftCab Verification Code</h2>
    <p style="margin: 0 0 20px; font-size: 14px; color: #475569;">
      Hi ${escapeHtml(name || 'Rider')}, use the one-time password (OTP) below to complete your login.
    </p>
    <div style="background: #fef3c7; border: 1px solid #fcd34d; border-radius: 10px; padding: 16px; text-align: center; margin-bottom: 20px;">
      <span style="font-size: 32px; font-weight: 700; letter-spacing: 8px; color: #92400e; font-family: monospace;">
        ${otp}
      </span>
    </div>
    <p style="margin: 0 0 8px; font-size: 13px; color: #64748b;">
      This code expires in <strong>${expiryMinutes} minute(s)</strong>.
    </p>
    <p style="margin: 0; font-size: 12px; color: #94a3b8;">
      If you did not request this login code, you can safely ignore this email.
    </p>
  </div>
`;

const createEmailService = ({
  apiKey = config.brevoApiKey,
  senderEmail = config.brevoSenderEmail,
  senderName = config.brevoSenderName,
  fetchFn = globalThis.fetch,
} = {}) => ({
  isConfigured() {
    return Boolean(apiKey && senderEmail);
  },

  async sendOtpEmail({ to, name, otp, expiryMinutes = config.otpExpiryMinutes }) {
    if (!this.isConfigured()) {
      throw new AppError(
        'Brevo email service is not configured. Set BREVO_API_KEY and BREVO_SENDER_EMAIL.',
        503
      );
    }

    if (typeof fetchFn !== 'function') {
      throw new AppError('HTTP fetch API is not available to send emails.', 500);
    }

    const payload = {
      sender: {
        name: senderName || 'SwiftCab',
        email: senderEmail,
      },
      to: [
        {
          email: to,
          ...(name ? { name } : {}),
        },
      ],
      subject: `Your SwiftCab Login OTP: ${otp}`,
      htmlContent: buildOtpEmailHtml({ name, otp, expiryMinutes }),
      textContent: `Hi ${name || 'Rider'},\n\nYour SwiftCab login OTP is: ${otp}\nThis code expires in ${expiryMinutes} minute(s).\n\nIf you did not request this code, please ignore this email.`,
    };

    let response;
    try {
      response = await fetchFn(BREVO_SMTP_URL, {
        method: 'POST',
        headers: {
          accept: 'application/json',
          'api-key': apiKey,
          'content-type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
    } catch (err) {
      throw new AppError(
        `Failed to connect to Brevo email service: ${err.message}`,
        502
      );
    }

    if (!response.ok) {
      let errorDetail = '';
      try {
        const body = await response.json();
        errorDetail = body?.message || JSON.stringify(body);
      } catch {
        errorDetail = response.statusText || '';
      }
      throw new AppError(
        `Failed to send OTP email via Brevo (${response.status})${errorDetail ? `: ${errorDetail}` : '.'}`,
        502
      );
    }

    return { sent: true };
  },
});

module.exports = {
  createEmailService,
  emailService: createEmailService(),
};
