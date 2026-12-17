import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FiUsers,
  FiCalendar,
  FiCheckSquare,
  FiShield,
  FiUserPlus,
  FiActivity,
  FiEdit2,
} from 'react-icons/fi';
import DashboardLayout from '../components/DashboardLayout';
import api from '../services/api';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('events'); // events | users | registrations | activity
  const [overview, setOverview] = useState(null);
  const [events, setEvents] = useState([]);
  const [users, setUsers] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  // Create Organizer / User modal form
  const [showAddUser, setShowAddUser] = useState(false);
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    password: '',
    role: 'organizer',
    department: 'Computer Science & Engineering',
  });

  const loadAdminData = async () => {
    try {
      setLoading(true);
      const [overviewRes, eventsRes, usersRes, regsRes] = await Promise.all([
        api.get('/api/admin/overview'),
        api.get('/api/events'),
        api.get('/api/admin/users'),
        api.get('/api/admin/registrations'),
      ]);
      setOverview(overviewRes.data);
      setEvents(eventsRes.data.events || []);
      setUsers(usersRes.data.users || []);
      setRegistrations(regsRes.data.registrations || []);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load admin data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleToggleEventApproval = async (eventObj) => {
    setError('');
    setFeedback('');
    try {
      const res = await api.patch(`/api/admin/events/${eventObj._id}/permission`, {
        isApproved: !eventObj.isApproved,
      });
      setFeedback(res.data.message);
      await loadAdminData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update event permissions.');
    }
  };

  const handleToggleEventCancel = async (eventObj) => {
    setError('');
    setFeedback('');
    try {
      const nextStatus = eventObj.status === 'cancelled' ? 'upcoming' : 'cancelled';
      const res = await api.patch(`/api/admin/events/${eventObj._id}/permission`, {
        status: nextStatus,
      });
      setFeedback(res.data.message);
      await loadAdminData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update event status.');
    }
  };

  const handleUpdateUser = async (userId, payload) => {
    setError('');
    setFeedback('');
    try {
      const res = await api.put(`/api/admin/users/${userId}`, payload);
      setFeedback(res.data.message);
      await loadAdminData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update user.');
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setError('');
    setFeedback('');
    try {
      const res = await api.post('/api/admin/users', newUser);
      setFeedback(res.data.message);
      setShowAddUser(false);
      setNewUser({
        name: '',
        email: '',
        password: '',
        role: 'organizer',
        department: 'Computer Science & Engineering',
      });
      await loadAdminData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create account.');
    }
  };

  const stats = overview?.stats || {};
  const statCards = [
    { label: 'Total Events', value: stats.totalEvents ?? 0, icon: FiCalendar, color: 'bg-brand-100 text-brand-600' },
    { label: 'Total Users', value: stats.totalUsers ?? 0, icon: FiUsers, color: 'bg-purple-100 text-purple-600' },
    { label: 'Organizers', value: stats.totalOrganizers ?? 0, icon: FiShield, color: 'bg-amber-100 text-amber-600' },
    { label: 'Active Registrations', value: stats.totalRegistrations ?? 0, icon: FiCheckSquare, color: 'bg-emerald-100 text-emerald-600' },
  ];

  const formatDate = (d) =>
    new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <DashboardLayout
      title="Admin Dashboard"
      subtitle="Oversee all campus events, users, organizers, registrations, and permissions"
    >
      {feedback && (
        <div className="mb-5 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm font-medium">
          {feedback}
        </div>
      )}
      {error && (
        <div className="mb-5 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium">
          {error}
        </div>
      )}

      {/* Admin Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-7">
        {statCards.map((st) => {
          const Icon = st.icon;
          return (
            <div
              key={st.label}
              className="bg-white rounded-2xl border border-brand-100 p-5 flex items-center justify-between shadow-xs"
            >
              <div>
                <p className="text-xs font-semibold text-slate-500">{st.label}</p>
                <p className="text-3xl font-extrabold text-slate-900 mt-1.5">
                  {loading ? '—' : st.value}
                </p>
              </div>
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${st.color}`}>
                <Icon className="w-6 h-6" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Navigation Tabs + Add Organizer Button */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="inline-flex flex-wrap p-1 rounded-2xl bg-white border border-brand-100 shadow-xs gap-1">
          {[
            { id: 'events', label: `All Events (${events.length})` },
            { id: 'users', label: `Users & Organizers (${users.length})` },
            { id: 'registrations', label: `Registrations (${registrations.length})` },
            { id: 'activity', label: 'Event Activities' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                activeTab === tab.id
                  ? 'bg-brand-600 text-white'
                  : 'text-slate-600 hover:text-brand-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <button
          onClick={() => setShowAddUser((prev) => !prev)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700 shadow-sm shadow-brand-200 transition-colors"
        >
          <FiUserPlus className="w-4 h-4" />
          Add Organizer / User
        </button>
      </div>

      {/* Inline Create Organizer / User Form */}
      {showAddUser && (
        <form
          onSubmit={handleCreateUser}
          className="mb-6 bg-white rounded-2xl border border-brand-200 p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end shadow-sm"
        >
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
            <input
              type="text"
              value={newUser.name}
              onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
              placeholder="Organizer Name"
              className="w-full px-3 py-2 rounded-xl border border-brand-200 text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
            <input
              type="email"
              value={newUser.email}
              onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
              placeholder="org@college.edu"
              className="w-full px-3 py-2 rounded-xl border border-brand-200 text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
            <input
              type="password"
              value={newUser.password}
              onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
              placeholder="Min 6 chars"
              className="w-full px-3 py-2 rounded-xl border border-brand-200 text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Role</label>
            <select
              value={newUser.role}
              onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-brand-200 text-sm bg-white"
            >
              <option value="organizer">Organizer</option>
              <option value="student">Student</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <button
            type="submit"
            className="py-2.5 px-4 rounded-xl bg-brand-600 text-white text-sm font-semibold hover:bg-brand-700"
          >
            Create Account
          </button>
        </form>
      )}

      {/* TAB 1: ALL EVENTS & PERMISSIONS */}
      {activeTab === 'events' && (
        <div className="bg-white rounded-2xl border border-brand-100 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-brand-50/80 border-b border-brand-100 text-xs font-semibold text-slate-600">
                  <th className="py-3.5 px-5">Event Title</th>
                  <th className="py-3.5 px-4">Organizer</th>
                  <th className="py-3.5 px-4">Date & Seats</th>
                  <th className="py-3.5 px-4">Permission</th>
                  <th className="py-3.5 px-5 text-right">Manage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-50 text-sm">
                {events.map((ev) => (
                  <tr key={ev._id} className="hover:bg-brand-50/30">
                    <td className="py-4 px-5">
                      <Link to={`/events/${ev._id}`} className="font-bold text-slate-900 hover:text-brand-700">
                        {ev.title}
                      </Link>
                      <p className="text-xs text-slate-500">{ev.category} • {ev.venue}</p>
                    </td>
                    <td className="py-4 px-4 text-xs text-slate-700">
                      {ev.organizer?.name || ev.organizerName}
                    </td>
                    <td className="py-4 px-4 text-xs">
                      <p className="font-semibold text-slate-800">{formatDate(ev.eventDate)}</p>
                      <p className="text-brand-600">
                        {ev.registeredCount}/{ev.maxCapacity} filled
                      </p>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex flex-wrap gap-1.5">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                            ev.isApproved
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-amber-100 text-amber-700'
                          }`}
                        >
                          {ev.isApproved ? 'Approved' : 'Restricted'}
                        </span>
                        {ev.status === 'cancelled' && (
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-100 text-rose-700">
                            Cancelled
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-5">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleToggleEventApproval(ev)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                            ev.isApproved
                              ? 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                              : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                          }`}
                        >
                          {ev.isApproved ? 'Restrict' : 'Approve'}
                        </button>
                        <button
                          onClick={() => handleToggleEventCancel(ev)}
                          className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 text-xs font-semibold hover:bg-rose-100"
                        >
                          {ev.status === 'cancelled' ? 'Re-open' : 'Cancel'}
                        </button>
                        <Link
                          to={`/organizer/edit-event/${ev._id}`}
                          className="p-2 rounded-lg border border-brand-200 text-brand-700 hover:bg-brand-50"
                          title="Edit Event"
                        >
                          <FiEdit2 className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: USERS & ORGANIZERS */}
      {activeTab === 'users' && (
        <div className="bg-white rounded-2xl border border-brand-100 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-brand-50/80 border-b border-brand-100 text-xs font-semibold text-slate-600">
                  <th className="py-3.5 px-5">User</th>
                  <th className="py-3.5 px-4">Department</th>
                  <th className="py-3.5 px-4">Role</th>
                  <th className="py-3.5 px-4">Account Status</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-50 text-sm">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-brand-50/30">
                    <td className="py-4 px-5">
                      <p className="font-bold text-slate-900">{u.name}</p>
                      <p className="text-xs text-slate-500">{u.email}</p>
                    </td>
                    <td className="py-4 px-4 text-xs text-slate-600">{u.department || '—'}</td>
                    <td className="py-4 px-4">
                      <select
                        value={u.role}
                        onChange={(e) => handleUpdateUser(u._id, { role: e.target.value })}
                        className="px-2.5 py-1 rounded-lg border border-brand-200 text-xs font-semibold bg-white capitalize"
                      >
                        <option value="student">Student</option>
                        <option value="organizer">Organizer</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td className="py-4 px-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                          u.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                        }`}
                      >
                        {u.isActive ? 'Active' : 'Disabled'}
                      </span>
                    </td>
                    <td className="py-4 px-5 text-right">
                      <button
                        onClick={() => handleUpdateUser(u._id, { isActive: !u.isActive })}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                          u.isActive
                            ? 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                            : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                        }`}
                      >
                        {u.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: ALL REGISTRATIONS */}
      {activeTab === 'registrations' && (
        <div className="bg-white rounded-2xl border border-brand-100 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-brand-50/80 border-b border-brand-100 text-xs font-semibold text-slate-600">
                  <th className="py-3.5 px-5">Student</th>
                  <th className="py-3.5 px-4">Event</th>
                  <th className="py-3.5 px-4">Registered Date</th>
                  <th className="py-3.5 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-50 text-sm">
                {registrations.map((r) => (
                  <tr key={r._id} className="hover:bg-brand-50/30">
                    <td className="py-4 px-5">
                      <p className="font-bold text-slate-900">{r.student?.name}</p>
                      <p className="text-xs text-slate-500">{r.student?.email}</p>
                    </td>
                    <td className="py-4 px-4">
                      <p className="font-semibold text-slate-800">{r.event?.title}</p>
                      <p className="text-xs text-slate-500">{r.event?.venue}</p>
                    </td>
                    <td className="py-4 px-4 text-xs text-slate-600">{formatDate(r.registeredAt)}</td>
                    <td className="py-4 px-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${
                          r.status === 'registered'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-rose-100 text-rose-700'
                        }`}
                      >
                        {r.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: EVENT ACTIVITIES */}
      {activeTab === 'activity' && (
        <div className="bg-white rounded-2xl border border-brand-100 p-6 space-y-4 shadow-xs">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <FiActivity className="text-brand-600" /> Recent Campus Event Activity
          </h3>
          {(overview?.recentActivities || []).length === 0 ? (
            <p className="text-sm text-slate-500">No recent activities logged yet.</p>
          ) : (
            <div className="space-y-3">
              {overview.recentActivities.map((act) => (
                <div
                  key={act._id}
                  className="p-4 rounded-xl bg-brand-50/50 border border-brand-100 flex items-center justify-between gap-4"
                >
                  <div className="text-sm">
                    <span className="font-bold text-slate-900">{act.student?.name}</span>{' '}
                    <span className="text-slate-600">
                      {act.status === 'cancelled' ? 'cancelled registration for' : 'registered for'}
                    </span>{' '}
                    <span className="font-semibold text-brand-700">{act.event?.title}</span>
                  </div>
                  <span className="text-xs text-slate-500 shrink-0">{formatDate(act.createdAt)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
};

export default AdminDashboard;
