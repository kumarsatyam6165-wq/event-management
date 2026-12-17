import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FiCalendar,
  FiUsers,
  FiPlusCircle,
  FiEdit2,
  FiXCircle,
  FiEye,
  FiSearch,
  FiCheckCircle,
  FiTrendingUp,
} from 'react-icons/fi';
import DashboardLayout from '../components/DashboardLayout';
import api from '../services/api';

const OrganizerDashboard = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  // Attendee Drawer / Modal state
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [attendees, setAttendees] = useState([]);
  const [attendeeSearch, setAttendeeSearch] = useState('');
  const [loadingAttendees, setLoadingAttendees] = useState(false);

  const fetchMyEvents = async () => {
    try {
      setLoading(true);
      const res = await api.get('/api/events', { params: { mine: 'true' } });
      setEvents(res.data.events || []);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load organizer events.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyEvents();
  }, []);

  const fetchAttendees = async (eventObj, searchQuery = '') => {
    setSelectedEvent(eventObj);
    setLoadingAttendees(true);
    try {
      const res = await api.get(`/api/events/${eventObj._id}/registrations`, {
        params: searchQuery.trim() ? { search: searchQuery.trim() } : {},
      });
      setAttendees(res.data.registrations || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load registered students.');
    } finally {
      setLoadingAttendees(false);
    }
  };

  // Re-fetch attendees when search term changes while modal is open
  useEffect(() => {
    if (!selectedEvent) return;
    const timer = setTimeout(() => {
      fetchAttendees(selectedEvent, attendeeSearch);
    }, 250);
    return () => clearTimeout(timer);
  }, [attendeeSearch]);

  const handleCancelEvent = async (eventId) => {
    setError('');
    setFeedback('');
    try {
      const res = await api.put(`/api/events/${eventId}`, { status: 'cancelled' });
      setFeedback(res.data.message || 'Event cancelled.');
      await fetchMyEvents();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not cancel event.');
    }
  };

  const totalEvents = events.length;
  const totalRegistrations = events.reduce((acc, ev) => acc + (ev.registeredCount || 0), 0);
  const availableSeats = events.reduce((acc, ev) => acc + (ev.availableSeats || 0), 0);
  const upcomingEvents = events.filter(
    (ev) => !ev.isPast && ev.status !== 'cancelled'
  ).length;

  const stats = [
    { label: 'Total Events', value: totalEvents, icon: FiCalendar, color: 'bg-brand-100 text-brand-600' },
    { label: 'Total Registrations', value: totalRegistrations, icon: FiUsers, color: 'bg-emerald-100 text-emerald-600' },
    { label: 'Available Seats', value: availableSeats, icon: FiTrendingUp, color: 'bg-purple-100 text-purple-600' },
    { label: 'Upcoming Events', value: upcomingEvents, icon: FiCheckCircle, color: 'bg-amber-100 text-amber-600' },
  ];

  const formatDate = (d) =>
    new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <DashboardLayout
      title="Organizer Dashboard"
      subtitle="Create events, monitor seats, and track registered students"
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

      {/* 4 Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-7">
        {stats.map((st) => {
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

      {/* Action Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
        <div>
          <h3 className="text-lg font-bold text-slate-900">Your Managed Events</h3>
          <p className="text-xs text-slate-500">Edit event details, cancel events, or inspect registered students</p>
        </div>
        <Link
          to="/organizer/create-event"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-600 text-white text-sm font-semibold hover:bg-brand-700 shadow-sm shadow-brand-200 transition-colors"
        >
          <FiPlusCircle className="w-4 h-4" />
          Create New Event
        </Link>
      </div>

      {/* Managed Events Table */}
      <div className="bg-white rounded-2xl border border-brand-100 overflow-hidden shadow-xs">
        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">Loading your events...</div>
        ) : events.length === 0 ? (
          <div className="p-12 text-center">
            <p className="font-semibold text-slate-700">You haven&apos;t created any events yet.</p>
            <Link
              to="/organizer/create-event"
              className="inline-block mt-3 px-5 py-2.5 rounded-xl bg-brand-600 text-white text-sm font-semibold"
            >
              Create Your First Event
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-brand-50/80 border-b border-brand-100 text-xs font-semibold text-slate-600">
                  <th className="py-3.5 px-5">Event</th>
                  <th className="py-3.5 px-4">Date & Venue</th>
                  <th className="py-3.5 px-4">Registrations & Seats</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-50 text-sm">
                {events.map((ev) => (
                  <tr key={ev._id} className="hover:bg-brand-50/30 transition-colors">
                    <td className="py-4 px-5">
                      <p className="font-bold text-slate-900">{ev.title}</p>
                      <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-brand-100 text-brand-700">
                        {ev.category}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-xs text-slate-600">
                      <p className="font-semibold text-slate-800">{formatDate(ev.eventDate)}</p>
                      <p className="mt-0.5">{ev.venue}</p>
                    </td>
                    <td className="py-4 px-4 text-xs">
                      <p className="font-bold text-slate-800">
                        {ev.registeredCount} / {ev.maxCapacity} registered
                      </p>
                      <p className="text-brand-600 font-medium mt-0.5">
                        {ev.availableSeats} seats available
                      </p>
                    </td>
                    <td className="py-4 px-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${
                          ev.status === 'cancelled'
                            ? 'bg-rose-100 text-rose-700'
                            : ev.isPast
                            ? 'bg-slate-100 text-slate-600'
                            : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        {ev.status === 'cancelled' ? 'Cancelled' : ev.isPast ? 'Completed' : 'Upcoming'}
                      </span>
                    </td>
                    <td className="py-4 px-5">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => {
                            setAttendeeSearch('');
                            fetchAttendees(ev, '');
                          }}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-brand-50 text-brand-700 text-xs font-semibold hover:bg-brand-100"
                        >
                          <FiUsers className="w-3.5 h-3.5" />
                          Students
                        </button>
                        <Link
                          to={`/events/${ev._id}`}
                          className="p-2 rounded-lg border border-brand-200 text-slate-600 hover:bg-brand-50"
                          title="View Details"
                        >
                          <FiEye className="w-3.5 h-3.5" />
                        </Link>
                        <Link
                          to={`/organizer/edit-event/${ev._id}`}
                          className="p-2 rounded-lg border border-brand-200 text-brand-700 hover:bg-brand-50"
                          title="Edit Event"
                        >
                          <FiEdit2 className="w-3.5 h-3.5" />
                        </Link>
                        {ev.status !== 'cancelled' && !ev.isPast && (
                          <button
                            onClick={() => handleCancelEvent(ev._id)}
                            className="p-2 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50"
                            title="Cancel Event"
                          >
                            <FiXCircle className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Registered Students Modal / Drawer */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-brand-100 max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-brand-100 flex items-start justify-between gap-4">
              <div>
                <h4 className="text-lg font-bold text-slate-900">
                  Registered Students — {selectedEvent.title}
                </h4>
                <p className="text-xs text-slate-500 mt-1">
                  {selectedEvent.registeredCount} registered • {selectedEvent.availableSeats} seats left
                </p>
              </div>
              <button
                onClick={() => setSelectedEvent(null)}
                className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-600 text-xs font-semibold hover:bg-slate-200"
              >
                Close
              </button>
            </div>

            <div className="p-4 border-b border-brand-50 bg-brand-50/40">
              <div className="relative">
                <FiSearch className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={attendeeSearch}
                  onChange={(e) => setAttendeeSearch(e.target.value)}
                  placeholder="Search registered students by name or email..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-brand-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
            </div>

            <div className="p-5 overflow-y-auto flex-1">
              {loadingAttendees ? (
                <p className="text-center text-sm text-slate-500 py-8">Loading student list...</p>
              ) : attendees.length === 0 ? (
                <p className="text-center text-sm text-slate-500 py-8">
                  No students found matching your search.
                </p>
              ) : (
                <div className="space-y-3">
                  {attendees.map((reg) => (
                    <div
                      key={reg._id}
                      className="p-3.5 rounded-2xl border border-brand-100 flex items-center justify-between gap-4"
                    >
                      <div>
                        <p className="text-sm font-bold text-slate-800">{reg.student?.name}</p>
                        <p className="text-xs text-slate-500">{reg.student?.email}</p>
                        {reg.student?.department && (
                          <p className="text-[11px] text-brand-600 mt-0.5">
                            {reg.student.department}
                          </p>
                        )}
                      </div>
                      <div className="text-right">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${
                            reg.status === 'registered'
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-rose-100 text-rose-700'
                          }`}
                        >
                          {reg.status}
                        </span>
                        <p className="text-[11px] text-slate-400 mt-1">
                          {formatDate(reg.registeredAt)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default OrganizerDashboard;
