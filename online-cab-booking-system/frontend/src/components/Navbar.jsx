import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Car, LogOut, Menu, User, X, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import logoUrl from '../assets/logo.svg';

const Navbar = () => {
  const { isAuthenticated, role, account, socketConnected, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? 'bg-amber-500/15 text-amber-400'
        : 'text-slate-300 hover:text-white hover:bg-slate-800'
    }`;

  const dashboardPath = role === 'driver' ? '/driver/dashboard' : '/user/dashboard';

  return (
    <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur border-b border-slate-800 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand */}
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2.5 group"
          >
            <img src={logoUrl} alt="Online Cab Booking System logo" className="w-9 h-9 rounded-lg" />
            <div>
              <span className="text-sm sm:text-base font-extrabold tracking-wide text-white uppercase whitespace-nowrap">
                ONLINE <span className="text-amber-400">CAB BOOKING</span> SYSTEM
              </span>
              <span className="hidden sm:block text-[10px] uppercase tracking-widest text-slate-400 -mt-0.5">
                Real-Time Dispatch
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-2">
            {!isAuthenticated ? (
              <>
                <NavLink to="/" className={navLinkClass} end>
                  Home
                </NavLink>
                <div className="h-4 w-px bg-slate-700 mx-1" />
                <NavLink to="/user/login" className={navLinkClass}>
                  <span className="inline-flex items-center gap-1.5">
                    <User className="w-4 h-4" /> User Login
                  </span>
                </NavLink>
                <NavLink to="/user/register" className={navLinkClass}>
                  User Register
                </NavLink>
                <div className="h-4 w-px bg-slate-700 mx-1" />
                <NavLink to="/driver/login" className={navLinkClass}>
                  <span className="inline-flex items-center gap-1.5">
                    <Car className="w-4 h-4" /> Driver Login
                  </span>
                </NavLink>
                <Link
                  to="/driver/register"
                  className="ml-1 px-4 py-2 rounded-lg text-sm font-semibold bg-amber-500 text-slate-950 hover:bg-amber-400 transition-colors"
                >
                  Drive With Us
                </Link>
              </>
            ) : (
              <>
                <NavLink to={dashboardPath} className={navLinkClass}>
                  <span className="inline-flex items-center gap-1.5">
                    <LayoutDashboard className="w-4 h-4" />
                    {role === 'driver' ? 'Driver Dashboard' : 'User Dashboard'}
                  </span>
                </NavLink>

                <div className="flex items-center gap-2.5 ml-2 pl-3 border-l border-slate-700">
                  <span
                    title={socketConnected ? 'Real-time updates connected' : 'Reconnecting...'}
                    className={`w-2.5 h-2.5 rounded-full ${
                      socketConnected ? 'bg-emerald-400' : 'bg-amber-400 animate-pulse'
                    }`}
                  />
                  <div className="text-right leading-tight">
                    <p className="text-sm font-medium text-white">{account?.name}</p>
                    <p className="text-[11px] uppercase tracking-wider text-amber-400">
                      {role}
                    </p>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="ml-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium bg-slate-800 hover:bg-rose-600/90 text-slate-200 hover:text-white transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </button>
                </div>
              </>
            )}
          </nav>

          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-800 bg-slate-900 px-4 py-3 space-y-1.5">
          {!isAuthenticated ? (
            <>
              <NavLink
                to="/"
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `block px-3 py-2 rounded-lg text-sm font-medium ${
                    isActive ? 'bg-amber-500/15 text-amber-400' : 'text-slate-300'
                  }`
                }
                end
              >
                Home
              </NavLink>
              <div className="pt-2 pb-1 text-xs uppercase tracking-wider text-slate-500 px-3">
                Riders
              </div>
              <NavLink
                to="/user/login"
                onClick={() => setMobileOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm text-slate-200 hover:bg-slate-800"
              >
                User Login
              </NavLink>
              <NavLink
                to="/user/register"
                onClick={() => setMobileOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm text-slate-200 hover:bg-slate-800"
              >
                User Register
              </NavLink>
              <div className="pt-2 pb-1 text-xs uppercase tracking-wider text-slate-500 px-3">
                Drivers
              </div>
              <NavLink
                to="/driver/login"
                onClick={() => setMobileOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm text-slate-200 hover:bg-slate-800"
              >
                Driver Login
              </NavLink>
              <NavLink
                to="/driver/register"
                onClick={() => setMobileOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-semibold text-amber-400 hover:bg-slate-800"
              >
                Driver Register
              </NavLink>
            </>
          ) : (
            <>
              <div className="px-3 py-2 flex items-center justify-between border-b border-slate-800 mb-2">
                <div>
                  <p className="text-sm font-semibold text-white">{account?.name}</p>
                  <p className="text-xs uppercase text-amber-400">{role} Account</p>
                </div>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full ${
                    socketConnected
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-amber-500/20 text-amber-300'
                  }`}
                >
                  {socketConnected ? 'Live' : 'Connecting'}
                </span>
              </div>
              <NavLink
                to={dashboardPath}
                onClick={() => setMobileOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-medium bg-slate-800 text-amber-400"
              >
                {role === 'driver' ? 'Driver Dashboard' : 'User Dashboard'}
              </NavLink>
              <button
                onClick={handleLogout}
                className="w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-rose-400 hover:bg-slate-800"
              >
                Logout
              </button>
            </>
          )}
        </div>
      )}
    </header>
  );
};

export default Navbar;
