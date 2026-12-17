import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiCalendar, FiMapPin, FiXCircle, FiCheckCircle, FiArrowRight } from 'react-icons/fi';
import DashboardLayout from '../components/DashboardLayout';
import api from '../services/api';

const MyRegistrations = () => {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [filterStatus, setFilterStatus] = useState('all'); // all | registered | cancelled

  const fetchRegistrations = async () => {
    try {
      setLoading(true);
      const res = await api.get('/api/registrations/my');
      setRegistrations(res.data.registrations || []);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load your registrations.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRegistrations();
  }, []);

  const handleCancel = async (regId) => {
    setCancellingId(regId);
    setError('');
    setFeedback('');
    try {
      const res = await api.delete(`/api/registrations/${regId}`);
      setFeedback(res.data.message || 'Registration cancelled successfully.');
      await fetchRegistrations();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not cancel registration.');
    } finally {
      setCancellingId(null);
    }
  };

  const filtered = registrations.filter((r) => {
    if (filterStatus === 'all') return true;
    return r.status === filterStatus;
  });

  const formatDate = (d) =>
    new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <DashboardLayout
      title="My Registrations"
      subtitle="Track your confirmed seats, event dates, and manage cancellations"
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

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="inline-flex p-1 rounded-xl bg-white border border-brand-100 shadow-xs">
          {[
            { id: 'all', label: 'All' },
            { id: 'registered', label: 'Confirmed' },
            { id: 'cancelled', label: 'Cancelled' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterStatus(tab.id)}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                filterStatus === tab.id
                  ? 'bg-brand-600 text-white'
                  : 'text-slate-600 hover:text-brand-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <Link
          to="/events"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700 transition-colors"
        >
          Browse More Events <FiArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-28 rounded-2xl bg-white border border-brand-100 animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-brand-100 p-12 text-center">
          <p className="text-base font-semibold text-slate-700">No registrations found.</p>
          <p className="text-sm text-slate-500 mt-1">
            Explore upcoming workshops, hackathons, and cultural events to register.
          </p>
          <Link
            to="/events"
            className="inline-block mt-4 px-5 py-2.5 rounded-xl bg-brand-600 text-white text-sm font-semibold hover:bg-brand-700"
          >
            Browse Events
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((reg) => {
            const ev = reg.event;
            const isPast = new Date(ev.eventDate) < new Date();
            const canCancel = reg.status === 'registered' && !isPast && ev.status !== 'cancelled';

            return (
              <div
                key={reg._id}
                className="bg-white rounded-2xl border border-brand-100 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs hover:shadow-md hover:shadow-brand-100/50 transition-all"
              >
                <div className="flex items-start gap-4 min-w-0">
                  <img
                    src={ev.imageUrl}
                    alt={ev.title}
                    className="w-20 h-20 rounded-xl object-cover shrink-0 bg-brand-50 hidden sm:block"
                  />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-brand-100 text-brand-700">
                        {ev.category}
                      </span>
                      {reg.status === 'registered' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-700">
                          <FiCheckCircle className="w-3 h-3" /> Confirmed
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-100 text-rose-700">
                          <FiXCircle className="w-3 h-3" /> Cancelled
                        </span>
                      )}
                      {ev.status === 'cancelled' && (
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-700">
                          Event Cancelled
                        </span>
                      )}
                    </div>

                    <Link
                      to={`/events/${ev._id}`}
                      className="text-base font-bold text-slate-900 hover:text-brand-700 transition-colors block truncate"
                    >
                      {ev.title}
                    </Link>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 mt-1.5">
                      <span className="inline-flex items-center gap-1.5">
                        <FiCalendar className="w-3.5 h-3.5 text-brand-500" />
                        {formatDate(ev.eventDate)}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <FiMapPin className="w-3.5 h-3.5 text-brand-500" />
                        {ev.venue}
                      </span>
                      <span>
                        Registered on {formatDate(reg.registeredAt)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <Link
                    to={`/events/${ev._id}`}
                    className="px-4 py-2 rounded-xl border border-brand-200 text-brand-700 text-xs font-semibold hover:bg-brand-50 transition-colors"
                  >
                    View Event
                  </Link>

                  {canCancel && (
                    <button
                      onClick={() => handleCancel(reg._id)}
                      disabled={cancellingId === reg._id}
                      className="px-4 py-2 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-semibold hover:bg-rose-100 disabled:opacity-60 transition-colors"
                    >
                      {cancellingId === reg._id ? 'Cancelling...' : 'Cancel Registration'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </DashboardLayout>
  );
};

export default MyRegistrations;
