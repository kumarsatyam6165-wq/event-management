import { NavLink, useNavigate } from 'react-router-dom';
import {
  FiGrid,
  FiCalendar,
  FiCheckSquare,
  FiBell,
  FiUser,
  FiLogOut,
  FiPlusCircle,
  FiShield,
  FiX,
  FiAward,
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';

const Sidebar = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Role-specific navigation menu items
  const getNavItems = () => {
    if (user?.role === 'organizer') {
      return [
        { label: 'Dashboard', to: '/organizer', icon: FiGrid },
        { label: 'Create Event', to: '/organizer/create-event', icon: FiPlusCircle },
        { label: 'Browse Events', to: '/events', icon: FiCalendar },
        { label: 'Notifications', to: '/notifications', icon: FiBell },
        { label: 'Profile', to: '/profile', icon: FiUser },
      ];
    }

    if (user?.role === 'admin') {
      return [
        { label: 'Admin Dashboard', to: '/admin', icon: FiShield },
        { label: 'Create Event', to: '/organizer/create-event', icon: FiPlusCircle },
        { label: 'Browse Events', to: '/events', icon: FiCalendar },
        { label: 'Notifications', to: '/notifications', icon: FiBell },
        { label: 'Profile', to: '/profile', icon: FiUser },
      ];
    }

    // Default: Student Sidebar (matches Assignment 3 requirements)
    return [
      { label: 'Dashboard', to: '/student', icon: FiGrid },
      { label: 'Browse Events', to: '/events', icon: FiCalendar },
      { label: 'My Registrations', to: '/my-registrations', icon: FiCheckSquare },
      { label: 'Notifications', to: '/notifications', icon: FiBell },
      { label: 'Profile', to: '/profile', icon: FiUser },
    ];
  };

  const navItems = getNavItems();

  const getInitials = (name = 'U') =>
    name
      .split(' ')
      .map((part) => part[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-xs lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-brand-100 flex flex-col justify-between transition-transform duration-200 ease-in-out lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Top Logo + Navigation */}
        <div>
          <div className="flex items-center justify-between px-5 py-5 border-b border-brand-100/70">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-600 to-purple-500 text-white flex items-center justify-center shadow-md shadow-brand-200">
                <FiAward className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-base font-bold text-slate-900 leading-tight">CampusPulse</h1>
                <p className="text-xs font-medium text-brand-600">Event System</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-brand-50 lg:hidden"
              aria-label="Close sidebar"
            >
              <FiX className="w-5 h-5" />
            </button>
          </div>

          <nav className="px-3 py-5 space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/student' || item.to === '/organizer' || item.to === '/admin'}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                      isActive
                        ? 'bg-brand-600 text-white shadow-sm shadow-brand-200'
                        : 'text-slate-600 hover:bg-brand-50 hover:text-brand-700'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Bottom User Profile & Logout */}
        <div className="p-4 border-t border-brand-100/80 space-y-3">
          <div className="flex items-center gap-3 p-2.5 rounded-xl bg-brand-50/80 border border-brand-100">
            <div className="w-9 h-9 rounded-full bg-brand-600 text-white flex items-center justify-center text-xs font-bold shrink-0">
              {getInitials(user?.name)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-slate-800 truncate">{user?.name}</p>
              <p className="text-xs font-medium text-brand-600 capitalize">{user?.role}</p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 transition-colors"
          >
            <FiLogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
