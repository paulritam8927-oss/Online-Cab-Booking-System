import { Link } from 'react-router-dom';
import { ArrowRight, Car, CheckCircle2, Clock, MapPin, ShieldCheck, Zap } from 'lucide-react';
import heroCabImg from '../assets/hero-cab.svg';

const HomePage = () => {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="bg-slate-900 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(245,158,11,0.14),transparent_45%)] pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24 grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/25 text-amber-300 text-xs font-semibold uppercase tracking-wider">
              <Zap className="w-3.5 h-3.5" />
              Real-Time Cab Dispatch Platform
            </div>

            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight">
              Book your cab in seconds.{' '}
              <span className="text-amber-400">Track every update live.</span>
            </h1>

            <p className="text-slate-300 text-base sm:text-lg max-w-xl leading-relaxed">
              Our Online Cab Booking System connects passengers and verified drivers over instant
              WebSocket dispatch. Request a ride, receive immediate driver confirmation, and follow
              your trip from pickup to drop-off.
            </p>

            <div className="flex flex-wrap gap-3.5 pt-2">
              <Link
                to="/user/register"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm sm:text-base shadow-lg shadow-amber-500/20 transition-all"
              >
                Book a Ride Now
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/driver/register"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 font-semibold text-sm sm:text-base transition-all"
              >
                <Car className="w-4 h-4 text-amber-400" />
                Register as Driver
              </Link>
            </div>

            <div className="pt-4 flex flex-wrap items-center gap-6 text-sm text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Instant driver matching
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-amber-400" /> Role-protected portals
              </span>
            </div>
          </div>

          <div className="relative">
            <img
              src={heroCabImg}
              alt="Online Cab Booking System live booking illustration"
              className="w-full rounded-2xl shadow-2xl border border-slate-800"
            />
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Seamless Ride Workflow
          </h2>
          <p className="text-slate-600 mt-2">
            Built with MySQL atomic transactions and Socket.IO so no two drivers ever claim the
            same trip.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="w-11 h-11 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center mb-4">
              <MapPin className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">1. Request Your Pickup</h3>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Enter your pickup and destination locations from your Rider Dashboard. Your request is
              saved securely and broadcast immediately.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="w-11 h-11 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center mb-4">
              <Car className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">2. Driver Accepts Live</h3>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Available drivers see incoming requests in real time. Once accepted, you receive your
              driver&apos;s name, phone, and vehicle details instantly.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="w-11 h-11 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-4">
              <Clock className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">3. Track Start to Finish</h3>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Follow live ride status updates as your driver marks the trip Started and Completed,
              with full ride history stored in your account.
            </p>
          </div>
        </div>
      </section>

      {/* Dual Portal Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-amber-600">
                For Passengers
              </span>
              <h3 className="text-2xl font-bold text-slate-900 mt-1">Rider Portal</h3>
              <p className="text-slate-600 text-sm mt-2">
                Book cabs anytime, cancel pending requests before acceptance, inspect assigned
                driver &amp; cab details, and browse your complete trip history.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 mt-6">
              <Link
                to="/user/login"
                className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors"
              >
                Rider Login
              </Link>
              <Link
                to="/user/register"
                className="px-5 py-2.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 text-sm font-semibold transition-colors"
              >
                Create Rider Account
              </Link>
            </div>
          </div>

          <div className="bg-slate-900 text-white p-8 rounded-2xl border border-slate-800 shadow-sm flex flex-col justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                For Cab Partners
              </span>
              <h3 className="text-2xl font-bold mt-1">Driver Portal</h3>
              <p className="text-slate-300 text-sm mt-2">
                Manage your online availability, accept or decline incoming ride requests in real
                time, and update active rides to Started and Completed.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 mt-6">
              <Link
                to="/driver/login"
                className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-bold transition-colors"
              >
                Driver Login
              </Link>
              <Link
                to="/driver/register"
                className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 text-sm font-semibold transition-colors"
              >
                Register Vehicle &amp; Driver
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
