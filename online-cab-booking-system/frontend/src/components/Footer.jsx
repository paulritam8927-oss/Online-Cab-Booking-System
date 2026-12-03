import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-400 border-t border-slate-800 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm">
        <p>
          <span className="font-bold text-white uppercase tracking-wide">
            ONLINE <span className="text-amber-400">CAB BOOKING</span> SYSTEM
          </span>{' '}
          — Real-time Ride Dispatch
        </p>
        <div className="flex items-center gap-5">
          <Link to="/user/login" className="hover:text-amber-400 transition-colors">
            Rider Portal
          </Link>
          <Link to="/driver/login" className="hover:text-amber-400 transition-colors">
            Driver Portal
          </Link>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
