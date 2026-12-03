import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Car, Lock, Mail } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const DriverLoginPage = () => {
  const { loginDriver } = useAuth();
  const { showSuccess } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await loginDriver(form);
      showSuccess('Welcome back! Driver dashboard ready.');
      navigate('/driver/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-8.5rem)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-slate-900 text-white rounded-2xl shadow-xl border border-slate-800 p-8">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center justify-center mx-auto mb-3">
            <Car className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold">Driver Partner Login</h1>
          <p className="text-sm text-slate-400 mt-1">
            Sign in to view incoming ride requests and manage trips
          </p>
        </div>

        {error && (
          <div className="mb-5 flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-950/70 border border-rose-500/40 text-rose-200 text-sm">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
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
            {submitting ? 'Signing In...' : 'Sign In as Driver'}
          </button>
        </form>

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
