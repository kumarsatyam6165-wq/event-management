import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  FiArrowLeft,
  FiCalendar,
  FiClock,
  FiMapPin,
  FiUsers,
  FiUser,
  FiCheckCircle,
  FiXCircle,
  FiEdit2,
} from 'react-icons/fi';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1000&q=80';

const EventDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const fetchEvent = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/api/events/${id}`);
      setEvent(res.data.event);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load event details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvent();
  }, [id]);

  const handleRegister = async () => {
    setActionLoading(true);
    setError('');
    setFeedback('');
    try {
      const res = await api.post(`/api/events/${id}/register`);
      setFeedback(res.data.message || 'Registration confirmed!');
      await fetchEvent();
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancelRegistration = async () => {
    if (!event?.myRegistration?._id) return;
    setActionLoading(true);
    setError('');
    setFeedback('');
    try {
      const res = await api.delete(`/api/registrations/${event.myRegistration._id}`);
      setFeedback(res.data.message || 'Registration cancelled.');
      await fetchEvent();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not cancel registration.');
    } finally {
      setActionLoading(false);
    }
  };

  const formatDate = (dateStr) =>
    new Date(dateStr).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });

  const canManage =
    user?.role === 'admin' ||
    (user?.role === 'organizer' && event?.organizer?._id === user?._id);

  const isRegistered = event?.myRegistration?.status === 'registered';
  const canRegister =
    user?.role === 'student' &&
    event &&
    event.status !== 'cancelled' &&
    !event.isPast &&
    !event.isDeadlinePassed &&
    !event.isFull &&
    !isRegistered;

  return (
    <DashboardLayout title="Event Details" subtitle="Complete schedule, seats, and registration info">
      <button
        onClick={() => navigate(-1)}
        className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-brand-700 hover:text-brand-800"
      >
        <FiArrowLeft className="w-4 h-4" />
        Back
      </button>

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
        <div className="h-96 rounded-3xl bg-white border border-brand-100 animate-pulse" />
      ) : !event ? (
        <div className="bg-white rounded-2xl border border-brand-100 p-10 text-center">
          <p className="text-slate-600 font-medium">Event could not be found.</p>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-brand-100 overflow-hidden shadow-sm">
          <div className="relative h-64 sm:h-80 w-full bg-brand-50">
            <img
              src={event.imageUrl || FALLBACK_IMAGE}
              alt={event.title}
              onError={(e) => {
                e.currentTarget.src = FALLBACK_IMAGE;
              }}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/75 via-slate-900/20 to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 text-white">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-brand-600 text-white">
                  {event.category}
                </span>
                {event.status === 'cancelled' && (
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-rose-600 text-white">
                    Cancelled
                  </span>
                )}
                {isRegistered && (
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500 text-white">
                    You are Registered
                  </span>
                )}
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold">{event.title}</h1>
            </div>
          </div>

          <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900 mb-2">About This Event</h2>
                <p className="text-slate-600 leading-relaxed whitespace-pre-line">
                  {event.description}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-2xl bg-brand-50/70 border border-brand-100 flex items-start gap-3">
                  <FiCalendar className="w-5 h-5 text-brand-600 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold text-slate-500">Event Date & Time</p>
                    <p className="text-sm font-bold text-slate-800 mt-0.5">
                      {formatDate(event.eventDate)}
                    </p>
                    <p className="text-xs text-slate-600">{event.eventTime}</p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-brand-50/70 border border-brand-100 flex items-start gap-3">
                  <FiClock className="w-5 h-5 text-brand-600 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold text-slate-500">Registration Deadline</p>
                    <p className="text-sm font-bold text-slate-800 mt-0.5">
                      {formatDate(event.registrationDeadline)}
                    </p>
                    <p className="text-xs text-slate-600">
                      {event.isDeadlinePassed ? 'Closed' : 'Open for registration'}
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-brand-50/70 border border-brand-100 flex items-start gap-3">
                  <FiMapPin className="w-5 h-5 text-brand-600 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold text-slate-500">Venue</p>
                    <p className="text-sm font-bold text-slate-800 mt-0.5">{event.venue}</p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-brand-50/70 border border-brand-100 flex items-start gap-3">
                  <FiUser className="w-5 h-5 text-brand-600 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold text-slate-500">Organized By</p>
                    <p className="text-sm font-bold text-slate-800 mt-0.5">
                      {event.organizer?.name || event.organizerName || 'Campus Organizer'}
                    </p>
                    {event.organizer?.department && (
                      <p className="text-xs text-slate-600">{event.organizer.department}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Action Card */}
            <div className="bg-brand-50/60 rounded-2xl border border-brand-100 p-6 flex flex-col justify-between gap-6 h-fit">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-600">Seat Availability</span>
                  <span className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-700">
                    <FiUsers className="w-4 h-4" />
                    {event.availableSeats} / {event.maxCapacity} left
                  </span>
                </div>

                <div className="w-full h-2.5 bg-brand-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      event.isFull ? 'bg-rose-500' : 'bg-brand-600'
                    }`}
                    style={{
                      width: `${Math.min(
                        100,
                        Math.round(((event.registeredCount || 0) / (event.maxCapacity || 1)) * 100)
                      )}%`,
                    }}
                  />
                </div>

                <p className="text-xs text-slate-500">
                  {event.registeredCount} student(s) currently registered.
                </p>
              </div>

              <div className="space-y-3">
                {user?.role === 'student' && (
                  <>
                    {isRegistered ? (
                      <div className="space-y-3">
                        <div className="p-3 rounded-xl bg-emerald-100/80 text-emerald-800 text-xs font-semibold flex items-center gap-2">
                          <FiCheckCircle className="w-4 h-4 shrink-0" />
                          Your registration is confirmed!
                        </div>
                        {!event.isPast && (
                          <button
                            onClick={handleCancelRegistration}
                            disabled={actionLoading}
                            className="w-full py-2.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 font-semibold text-sm hover:bg-rose-100 disabled:opacity-60 transition-colors flex items-center justify-center gap-2"
                          >
                            <FiXCircle className="w-4 h-4" />
                            {actionLoading ? 'Cancelling...' : 'Cancel Registration'}
                          </button>
                        )}
                      </div>
                    ) : canRegister ? (
                      <button
                        onClick={handleRegister}
                        disabled={actionLoading}
                        className="w-full py-3 rounded-xl bg-brand-600 text-white font-semibold text-sm hover:bg-brand-700 disabled:opacity-60 transition-colors shadow-md shadow-brand-200"
                      >
                        {actionLoading ? 'Registering...' : 'Register Now'}
                      </button>
                    ) : (
                      <div className="p-3 rounded-xl bg-slate-100 text-slate-600 text-xs font-semibold text-center">
                        {event.status === 'cancelled'
                          ? 'This event has been cancelled.'
                          : event.isPast
                          ? 'This event has already ended.'
                          : event.isFull
                          ? 'Event is full — no seats available.'
                          : 'Registration deadline has passed.'}
                      </div>
                    )}
                  </>
                )}

                {canManage && (
                  <Link
                    to={`/organizer/edit-event/${event._id}`}
                    className="w-full py-2.5 rounded-xl bg-white border border-brand-200 text-brand-700 font-semibold text-sm hover:bg-brand-50 transition-colors flex items-center justify-center gap-2"
                  >
                    <FiEdit2 className="w-4 h-4" />
                    Edit This Event
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default EventDetails;
