import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  KeyRound,
  Lock,
  Mail,
  Phone,
  RefreshCw,
  ShieldCheck,
  User,
  UserPlus,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const formatTime = (totalSeconds) => {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
};

const UserRegisterPage = () => {
  const { requestUserRegisterOtp, verifyUserRegisterOtp } = useAuth();
  const { showSuccess } = useToast();
  const navigate = useNavigate();

  const [step, setStep] = useState('details'); // 'details' | 'otp'
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
  });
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
      const data = await requestUserRegisterOtp(form);
      setStep('otp');
      setOtp('');
      setDevOtp(data.devOtp || '');
      setExpiresIn(data.expiresInSeconds || 300);
      setResendIn(data.resendInSeconds || 30);
      showSuccess(
        data.emailSent
          ? `OTP sent to ${form.email}. Please check your inbox (and spam folder).`
          : 'OTP generated! Enter the 6-digit code to finish registration.'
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
      const data = await requestUserRegisterOtp(form);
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
      await verifyUserRegisterOtp({ email: form.email, otp });
      showSuccess('Email verified! Rider account created successfully.');
      navigate('/user/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleBackToDetails = () => {
    setStep('details');
    setOtp('');
    setDevOtp('');
    setExpiresIn(0);
    setResendIn(0);
    setError('');
  };

  return (
    <div className="min-h-[calc(100vh-8.5rem)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg border border-slate-200 p-8">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto mb-3">
            {step === 'otp' ? <ShieldCheck className="w-6 h-6" /> : <UserPlus className="w-6 h-6" />}
          </div>
          <h1 className="text-2xl font-bold text-slate-900">
            {step === 'otp' ? 'Verify Email OTP' : 'Create Rider Account'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {step === 'otp'
              ? `Enter the 6-digit code sent to ${form.email}`
              : 'Register with email OTP verification to book cabs'}
          </p>
        </div>

        {error && (
          <div className="mb-5 flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {step === 'details' ? (
          <form onSubmit={handleRequestOtp} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Full Name</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  minLength={2}
                  placeholder="Alex Johnson"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                  placeholder="alex@example.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Phone Number
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  required
                  placeholder="+1 555 234 5678"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Password (min 6 characters)
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  required
                  minLength={6}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-sm"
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
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center justify-between">
                <span>
                  Dev mode OTP: <strong className="tracking-widest text-sm">{devOtp}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setOtp(devOtp);
                    setError('');
                  }}
                  className="font-semibold underline hover:text-amber-900"
                >
                  Auto-fill
                </button>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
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
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-base tracking-[0.35em] font-mono text-center"
                />
              </div>
              <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                <span>
                  {expiresIn > 0
                    ? `Expires in ${formatTime(expiresIn)}`
                    : 'OTP expired. Please resend.'}
                </span>
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={resendIn > 0 || resending}
                  className="inline-flex items-center gap-1 font-semibold text-amber-600 hover:text-amber-700 disabled:text-slate-400 disabled:cursor-not-allowed"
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
              {submitting ? 'Verifying & Creating...' : 'Verify & Create Account'}
            </button>

            <button
              type="button"
              onClick={handleBackToDetails}
              className="w-full py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium text-sm transition-colors inline-flex items-center justify-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Registration Form
            </button>
          </form>
        )}

        <div className="mt-6 pt-5 border-t border-slate-100 text-center space-y-2 text-sm text-slate-600">
          <p>
            Already have a rider account?{' '}
            <Link to="/user/login" className="font-semibold text-amber-600 hover:text-amber-700">
              Sign in
            </Link>
          </p>
          <p>
            Want to drive instead?{' '}
            <Link to="/driver/register" className="font-semibold text-slate-900 hover:underline">
              Driver Registration
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default UserRegisterPage;
