import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiMail, FiLock, FiEye, FiEyeOff, FiAward, FiUsers, FiShield, FiBookOpen } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';

const ROLE_TABS = [
  { id: 'student', label: 'Student Login', icon: FiBookOpen, demoEmail: 'student@college.edu' },
  { id: 'organizer', label: 'Organizer Login', icon: FiUsers, demoEmail: 'organizer@college.edu' },
  { id: 'admin', label: 'Admin Login', icon: FiShield, demoEmail: 'admin@college.edu' },
];

const Login = () => {
  const { login, getDashboardPath } = useAuth();
  const navigate = useNavigate();

  const [selectedRole, setSelectedRole] = useState('student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const activeTab = ROLE_TABS.find((t) => t.id === selectedRole);

  const fillDemoCredentials = () => {
    setEmail(activeTab.demoEmail);
    setPassword('password123');
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter both email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const loggedInUser = await login({
        email: email.trim(),
        password,
        expectedRole: selectedRole,
      });
      navigate(getDashboardPath(loggedInUser.role), { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-50 via-white to-purple-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl shadow-brand-100/70 border border-brand-100 p-7 sm:p-8">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-brand-600 to-purple-500 text-white flex items-center justify-center mx-auto shadow-lg shadow-brand-200 mb-3">
            <FiAward className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">Welcome Back</h1>
          <p className="text-sm text-slate-500 mt-1">
            College Event & Registration Management System
          </p>
        </div>

        {/* Role Selector Tabs */}
        <div className="grid grid-cols-3 gap-1.5 p-1 bg-brand-50 rounded-2xl border border-brand-100 mb-6">
          {ROLE_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = selectedRole === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setSelectedRole(tab.id);
                  setError('');
                }}
                className={`flex flex-col sm:flex-row items-center justify-center gap-1.5 py-2 px-2 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-white text-brand-700 shadow-xs'
                    : 'text-slate-500 hover:text-brand-600'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="capitalize">{tab.id}</span>
              </button>
            );
          })}
        </div>

        {error && (
          <div className="mb-4 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <FiMail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={activeTab.demoEmail}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-brand-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Password
            </label>
            <div className="relative">
              <FiLock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-brand-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-brand-600"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <FiEyeOff className="w-4 h-4" /> : <FiEye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl bg-brand-600 text-white font-semibold text-sm hover:bg-brand-700 disabled:opacity-60 transition-colors shadow-md shadow-brand-200"
          >
            {submitting ? 'Signing in...' : `Sign in as ${selectedRole}`}
          </button>
        </form>

        {/* Quick Demo Credential Helper */}
        <div className="mt-5 p-3 rounded-xl bg-brand-50/70 border border-brand-100 flex items-center justify-between gap-2">
          <div className="text-xs text-slate-600">
            <p className="font-semibold text-brand-800">Demo {selectedRole} account:</p>
            <p className="text-[11px]">{activeTab.demoEmail} / password123</p>
          </div>
          <button
            type="button"
            onClick={fillDemoCredentials}
            className="px-3 py-1.5 rounded-lg bg-white border border-brand-200 text-brand-700 text-xs font-semibold hover:bg-brand-100 transition-colors shrink-0"
          >
            Auto-fill
          </button>
        </div>

        <p className="mt-6 text-center text-sm text-slate-500">
          New student on campus?{' '}
          <Link to="/register" className="font-semibold text-brand-600 hover:text-brand-700">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
