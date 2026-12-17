import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FiCalendar,
  FiCheckCircle,
  FiAward,
  FiCompass,
  FiZap,
  FiArrowRight,
} from 'react-icons/fi';
import DashboardLayout from '../components/DashboardLayout';
import EventCard from '../components/EventCard';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const StudentDashboard = () => {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [myRegistrations, setMyRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [registeringId, setRegisteringId] = useState(null);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [eventsRes, regRes] = await Promise.all([
        api.get('/api/events'),
        api.get('/api/registrations/my'),
      ]);
      setEvents(eventsRes.data.events || []);
      setMyRegistrations(regRes.data.registrations || []);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const handleRegister = async (eventId) => {
    setRegisteringId(eventId);
    setFeedback('');
    setError('');
    try {
      const res = await api.post(`/api/events/${eventId}/register`);
      setFeedback(res.data.message || 'Successfully registered for the event!');
      await loadDashboardData();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not register for event.');
    } finally {
      setRegisteringId(null);
    }
  };

  const now = new Date();
  const activeRegistrations = myRegistrations.filter((r) => r.status === 'registered');
  const completedEventsCount = activeRegistrations.filter(
    (r) => r.event && new Date(r.event.eventDate) < now
  ).length;
  const upcomingRegisteredCount = activeRegistrations.filter(
    (r) => r.event && new Date(r.event.eventDate) >= now && r.event.status !== 'cancelled'
  ).length;
  const availableActivities = events.filter(
    (ev) => !ev.isPast && ev.status !== 'cancelled' && !ev.isDeadlinePassed && !ev.isFull
  );

  const statCards = [
    {
      label: 'Registered Events',
      value: activeRegistrations.length,
      icon: FiCalendar,
      iconBg: 'bg-brand-100 text-brand-600',
    },
    {
      label: 'Completed Events',
      value: completedEventsCount,
      icon: FiAward,
      iconBg: 'bg-emerald-100 text-emerald-600',
    },
    {
      label: 'Upcoming Events',
      value: upcomingRegisteredCount,
      icon: FiCheckCircle,
      iconBg: 'bg-amber-100 text-amber-600',
    },
    {
      label: 'Available Activities',
      value: availableActivities.length,
      icon: FiCompass,
      iconBg: 'bg-purple-100 text-purple-600',
    },
  ];

  const featuredEvents = events.filter((ev) => !ev.isPast && ev.status !== 'cancelled').slice(0, 3);

  return (
    <DashboardLayout
      title="Student Dashboard"
      subtitle={`Welcome back, ${user?.name}! Manage your campus events and registrations.`}
    >
      {/* Feedback & Errors */}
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

      {/* Top 4 Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-7">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="bg-white rounded-2xl border border-brand-100 p-5 flex items-center justify-between shadow-xs hover:shadow-md hover:shadow-brand-100/50 transition-all"
            >
              <div>
                <p className="text-xs font-semibold text-slate-500">{stat.label}</p>
                <p className="text-3xl font-extrabold text-slate-900 mt-1.5">
                  {loading ? '—' : stat.value}
                </p>
              </div>
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${stat.iconBg}`}>
                <Icon className="w-6 h-6" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-brand-600 via-purple-600 to-indigo-600 p-6 sm:p-8 text-white shadow-lg shadow-brand-200/70 mb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Discover Amazing Events!
            </h3>
            <p className="text-brand-100 text-sm sm:text-base mt-2">
              Expand your skills with hands-on workshops, hackathons, seminars, and cultural
              nights across campus.
            </p>
            <div className="flex flex-wrap items-center gap-3 mt-5">
              <span className="px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-xs text-xs font-semibold">
                {availableActivities.length} Open Events Right Now
              </span>
              <Link
                to="/events"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white text-brand-700 text-xs font-bold hover:bg-brand-50 transition-colors"
              >
                Explore All Events
                <FiArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
          <div className="hidden md:flex w-16 h-16 rounded-2xl bg-white/15 backdrop-blur-xs items-center justify-center shrink-0">
            <FiZap className="w-8 h-8 text-white" />
          </div>
        </div>
      </div>

      {/* Featured Upcoming Events */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900">Featured Upcoming Events</h3>
          <p className="text-xs text-slate-500">Register before seats fill up or deadlines close</p>
        </div>
        <Link
          to="/events"
          className="text-sm font-semibold text-brand-600 hover:text-brand-700 inline-flex items-center gap-1"
        >
          View all <FiArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-80 rounded-2xl bg-white border border-brand-100 animate-pulse" />
          ))}
        </div>
      ) : featuredEvents.length === 0 ? (
        <div className="bg-white rounded-2xl border border-brand-100 p-10 text-center">
          <p className="text-slate-600 font-medium">No upcoming events available right now.</p>
          <Link
            to="/events"
            className="inline-block mt-3 text-sm font-semibold text-brand-600 hover:underline"
          >
            Browse past events
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredEvents.map((event) => (
            <EventCard
              key={event._id}
              event={event}
              userRole={user?.role}
              onRegister={handleRegister}
              registeringId={registeringId}
            />
          ))}
        </div>
      )}
    </DashboardLayout>
  );
};

export default StudentDashboard;
