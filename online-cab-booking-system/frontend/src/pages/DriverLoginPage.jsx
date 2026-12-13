import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Car, KeyRound, Lock, Mail, RefreshCw, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const formatTime = (totalSeconds) => {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
};

const DriverLoginPage = () => {
  const { requestDriverLoginOtp, verifyDriverLoginOtp } = useAuth();
  const { showSuccess } = useToast();
  const navigate = useNavigate();

  const [step, setStep] = useState('credentials'); // 'credentials' | 'otp'
  const [form, setForm] = useState({ email: '', password: '' });
  const [otp, setOtp] = useState('');
  const [devOtp, setDevOtp] = useState('');
  const [expiresIn, setExpiresIn] = useState(0);
  const [resendIn, setResendIn] = useState(0);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    if (step !== 'otp') return undefined;
    if (expiresIn <= 0 && resendIn <= 0) return undefined;

    const timer = setInterval(() => {
      setExpiresIn((prev) => Math.max(0, prev - 1));
      setResendIn((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [step, expiresIn, resendIn]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleOtpChange = (e) => {
    const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 6);
    setOtp(digitsOnly);
    setError('');
  };

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const data = await requestDriverLoginOtp(form);
      setStep('otp');
      setOtp('');
      setDevOtp(data.devOtp || '');
      setExpiresIn(data.expiresInSeconds || 300);
      setResendIn(data.resendInSeconds || 30);
      showSuccess(
        data.emailSent
          ? `OTP sent to ${form.email}. Please check your inbox (and spam folder).`
          : 'OTP generated! Enter the 6-digit code to sign in.'
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendIn > 0 || resending) return;
    setError('');
    setResending(true);
    try {
      const data = await requestDriverLoginOtp(form);
      setOtp('');
      setDevOtp(data.devOtp || '');
      setExpiresIn(data.expiresInSeconds || 300);
      setResendIn(data.resendInSeconds || 30);
      showSuccess(
        data.emailSent
          ? `A new OTP has been sent to ${form.email}.`
          : 'A new OTP has been sent.'
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setResending(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (otp.length !== 6) {
      setError('Please enter the complete 6-digit OTP.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await verifyDriverLoginOtp({ email: form.email, otp });
      showSuccess('Welcome back! Driver dashboard ready.');
      navigate('/driver/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleBackToCredentials = () => {
    setStep('credentials');
    setOtp('');
    setDevOtp('');
    setExpiresIn(0);
    setResendIn(0);
    setError('');
  };

  return (
    <div className="min-h-[calc(100vh-8.5rem)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-slate-900 text-white rounded-2xl shadow-xl border border-slate-800 p-8">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center justify-center mx-auto mb-3">
            {step === 'otp' ? <ShieldCheck className="w-6 h-6" /> : <Car className="w-6 h-6" />}
          </div>
          <h1 className="text-2xl font-bold">
            {step === 'otp' ? 'Verify OTP' : 'Driver Partner Login'}
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            {step === 'otp'
              ? `Enter the 6-digit code sent for ${form.email}`
              : 'Sign in with password and OTP verification'}
          </p>
        </div>

        {error && (
          <div className="mb-5 flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-950/70 border border-rose-500/40 text-rose-200 text-sm">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        {step === 'credentials' ? (
          <form onSubmit={handleRequestOtp} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">
                Driver Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                  placeholder="driver@example.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  required
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-slate-950 font-bold text-sm transition-colors"
            >
              {submitting ? 'Sending OTP...' : 'Continue with OTP'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            {devOtp && (
              <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-200 text-xs flex items-center justify-between">
                <span>
                  Dev mode OTP: <strong className="tracking-widest text-sm text-amber-300">{devOtp}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setOtp(devOtp);
                    setError('');
                  }}
                  className="font-semibold underline hover:text-amber-100"
                >
                  Auto-fill
                </button>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">
                6-Digit Verification Code
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  name="otp"
                  value={otp}
                  onChange={handleOtpChange}
                  required
                  maxLength={6}
                  placeholder="000000"
                  autoFocus
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-base tracking-[0.35em] font-mono text-center"
                />
              </div>
              <div className="mt-2 flex items-center justify-between text-xs text-slate-400">
                <span>
                  {expiresIn > 0
                    ? `Expires in ${formatTime(expiresIn)}`
                    : 'OTP expired. Please resend.'}
                </span>
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={resendIn > 0 || resending}
                  className="inline-flex items-center gap-1 font-semibold text-amber-400 hover:text-amber-300 disabled:text-slate-500 disabled:cursor-not-allowed"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${resending ? 'animate-spin' : ''}`} />
                  {resendIn > 0 ? `Resend in ${resendIn}s` : 'Resend OTP'}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || otp.length !== 6}
              className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-slate-950 font-bold text-sm transition-colors"
            >
              {submitting ? 'Verifying...' : 'Verify & Sign In'}
            </button>

            <button
              type="button"
              onClick={handleBackToCredentials}
              className="w-full py-2.5 rounded-xl border border-slate-700 hover:bg-slate-800 text-slate-300 font-medium text-sm transition-colors inline-flex items-center justify-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Email &amp; Password
            </button>
          </form>
        )}

        <div className="mt-6 pt-5 border-t border-slate-800 text-center space-y-2 text-sm text-slate-400">
          <p>
            New driver partner?{' '}
            <Link to="/driver/register" className="font-semibold text-amber-400 hover:text-amber-300">
              Register with your vehicle
            </Link>
          </p>
          <p>
            Looking to book a cab?{' '}
            <Link to="/user/login" className="font-semibold text-white hover:underline">
              Go to Rider Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default DriverLoginPage;
