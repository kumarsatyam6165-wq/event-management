import { Link } from 'react-router-dom';
import { FiBell, FiMenu } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';

const Navbar = ({ title, subtitle, onMenuClick }) => {
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-20 bg-white/90 backdrop-blur-md border-b border-brand-100 px-4 sm:px-8 py-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={onMenuClick}
            className="p-2 rounded-xl border border-brand-100 text-slate-600 hover:bg-brand-50 lg:hidden"
            aria-label="Open navigation menu"
          >
            <FiMenu className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 truncate">{title}</h2>
            {subtitle && <p className="text-xs sm:text-sm text-slate-500 truncate">{subtitle}</p>}
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <Link
            to="/notifications"
            className="relative p-2.5 rounded-xl bg-brand-50 text-brand-700 hover:bg-brand-100 transition-colors"
            title="Notifications"
          >
            <FiBell className="w-5 h-5" />
            <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-white" />
          </Link>

          <Link
            to="/profile"
            className="hidden sm:flex items-center gap-2.5 pl-2 pr-3.5 py-1.5 rounded-xl bg-brand-50/70 border border-brand-100 hover:bg-brand-100/70 transition-colors"
          >
            <span className="w-7 h-7 rounded-lg bg-brand-600 text-white text-xs font-bold flex items-center justify-center">
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </span>
            <div className="text-left">
              <p className="text-xs font-semibold text-slate-800 leading-none">{user?.name}</p>
              <p className="text-[11px] text-brand-600 capitalize mt-0.5">{user?.role}</p>
            </div>
          </Link>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
