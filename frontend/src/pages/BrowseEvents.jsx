import { useEffect, useState } from 'react';
import { FiSearch, FiCalendar, FiFilter, FiRefreshCw } from 'react-icons/fi';
import DashboardLayout from '../components/DashboardLayout';
import EventCard from '../components/EventCard';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const CATEGORIES = ['All', 'Technical', 'Workshop', 'Cultural', 'Hackathon', 'Sports', 'Seminar', 'Other'];

const BrowseEvents = () => {
  const { user } = useAuth();

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [registeringId, setRegisteringId] = useState(null);

  // Filters
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [date, setDate] = useState('');
  const [timeframe, setTimeframe] = useState('all'); // all | upcoming | past

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (category !== 'All') params.category = category;
      if (date) params.date = date;
      if (timeframe !== 'all') params.timeframe = timeframe;

      const res = await api.get('/api/events', { params });
      setEvents(res.data.events || []);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch events.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchEvents();
    }, 250);
    return () => clearTimeout(timer);
  }, [search, category, date, timeframe]);

  const handleRegister = async (eventId) => {
    setRegisteringId(eventId);
    setFeedback('');
    setError('');
    try {
      const res = await api.post(`/api/events/${eventId}/register`);
      setFeedback(res.data.message || 'Successfully registered!');
      await fetchEvents();
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
    } finally {
      setRegisteringId(null);
    }
  };

  const resetFilters = () => {
    setSearch('');
    setCategory('All');
    setDate('');
    setTimeframe('all');
  };

  return (
    <DashboardLayout
      title="Browse Events"
      subtitle="Search by title, filter by category or date, and register in one click"
    >
      {/* Filters Bar */}
      <div className="bg-white rounded-2xl border border-brand-100 p-4 sm:p-5 mb-6 space-y-4 shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Search by title */}
          <div className="md:col-span-5 relative">
            <FiSearch className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search events by title or venue..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-brand-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          {/* Filter by category */}
          <div className="md:col-span-3 relative">
            <FiFilter className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-brand-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'All' ? 'All Categories' : cat}
                </option>
              ))}
            </select>
          </div>

          {/* Filter by date */}
          <div className="md:col-span-3 relative">
            <FiCalendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-brand-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div className="md:col-span-1 flex items-center">
            <button
              type="button"
              onClick={resetFilters}
              title="Reset Filters"
              className="w-full py-2.5 px-3 rounded-xl border border-brand-200 text-brand-700 bg-brand-50 hover:bg-brand-100 flex items-center justify-center transition-colors"
            >
              <FiRefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Upcoming / Past Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="inline-flex p-1 rounded-xl bg-brand-50 border border-brand-100">
            {[
              { id: 'all', label: 'All Events' },
              { id: 'upcoming', label: 'Upcoming Events' },
              { id: 'past', label: 'Past Events' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTimeframe(tab.id)}
                className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  timeframe === tab.id
                    ? 'bg-white text-brand-700 shadow-xs'
                    : 'text-slate-600 hover:text-brand-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <span className="text-xs font-medium text-slate-500">
            Showing <strong className="text-slate-800">{events.length}</strong> event(s)
          </span>
        </div>
      </div>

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

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-80 rounded-2xl bg-white border border-brand-100 animate-pulse" />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="bg-white rounded-2xl border border-brand-100 p-12 text-center">
          <p className="text-base font-semibold text-slate-700">No events match your filters.</p>
          <p className="text-sm text-slate-500 mt-1">Try clearing your search or choosing another date.</p>
          <button
            onClick={resetFilters}
            className="mt-4 px-5 py-2 rounded-xl bg-brand-600 text-white text-sm font-semibold hover:bg-brand-700 transition-colors"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map((event) => (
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

export default BrowseEvents;
