import { Link } from 'react-router-dom';
import {
  FiCalendar,
  FiMapPin,
  FiUsers,
  FiClock,
  FiCheckCircle,
  FiArrowRight,
  FiAlertCircle,
} from 'react-icons/fi';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1000&q=80';

const CATEGORY_COLORS = {
  Technical: 'bg-brand-100 text-brand-700',
  Workshop: 'bg-indigo-100 text-indigo-700',
  Cultural: 'bg-fuchsia-100 text-fuchsia-700',
  Hackathon: 'bg-violet-100 text-violet-700',
  Sports: 'bg-emerald-100 text-emerald-700',
  Seminar: 'bg-amber-100 text-amber-700',
  Other: 'bg-slate-100 text-slate-700',
};

const EventCard = ({ event, onRegister, registeringId, userRole }) => {
  const isRegistered = event.myRegistration?.status === 'registered';
  const isCancelled = event.status === 'cancelled';
  const isPast = event.isPast || event.computedStatus === 'completed';
  const isDeadlinePassed = event.isDeadlinePassed;
  const isFull = event.isFull || event.availableSeats <= 0;

  const formatDate = (dateStr) =>
    new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

  const fillPercent = Math.min(
    100,
    Math.round(((event.registeredCount || 0) / (event.maxCapacity || 1)) * 100)
  );

  // Determine badge state
  let statusBadge = { text: 'Open', cls: 'bg-emerald-100 text-emerald-700' };
  if (isCancelled) {
    statusBadge = { text: 'Cancelled', cls: 'bg-rose-100 text-rose-700' };
  } else if (isPast) {
    statusBadge = { text: 'Completed', cls: 'bg-slate-100 text-slate-600' };
  } else if (isRegistered) {
    statusBadge = { text: 'Registered', cls: 'bg-emerald-100 text-emerald-700' };
  } else if (isFull) {
    statusBadge = { text: 'Event Full', cls: 'bg-rose-100 text-rose-700' };
  } else if (isDeadlinePassed) {
    statusBadge = { text: 'Deadline Closed', cls: 'bg-amber-100 text-amber-700' };
  }

  const canRegister =
    userRole === 'student' &&
    !isCancelled &&
    !isPast &&
    !isDeadlinePassed &&
    !isFull &&
    !isRegistered;

  return (
    <div className="group bg-white rounded-2xl border border-brand-100 overflow-hidden shadow-xs hover:shadow-lg hover:shadow-brand-100/60 hover:-translate-y-0.5 transition-all duration-200 flex flex-col">
      {/* Event Cover Image */}
      <div className="relative h-44 w-full overflow-hidden bg-brand-50">
        <img
          src={event.imageUrl || FALLBACK_IMAGE}
          alt={event.title}
          onError={(e) => {
            e.currentTarget.src = FALLBACK_IMAGE;
          }}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/50 via-transparent to-transparent" />
        <div className="absolute top-3 left-3 flex items-center gap-2">
          <span
            className={`px-2.5 py-1 rounded-full text-xs font-semibold backdrop-blur-xs ${
              CATEGORY_COLORS[event.category] || CATEGORY_COLORS.Other
            }`}
          >
            {event.category}
          </span>
        </div>
        <div className="absolute top-3 right-3">
          <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${statusBadge.cls}`}>
            {statusBadge.text}
          </span>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900 line-clamp-1 group-hover:text-brand-700 transition-colors">
            {event.title}
          </h3>
          <p className="text-sm text-slate-500 mt-1.5 line-clamp-2">{event.description}</p>

          <div className="mt-4 space-y-2 text-xs text-slate-600">
            <div className="flex items-center gap-2">
              <FiCalendar className="w-4 h-4 text-brand-500 shrink-0" />
              <span>
                <strong className="text-slate-700">Date:</strong> {formatDate(event.eventDate)}
                {event.eventTime ? ` • ${event.eventTime}` : ''}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <FiClock className="w-4 h-4 text-brand-500 shrink-0" />
              <span>
                <strong className="text-slate-700">Deadline:</strong>{' '}
                {formatDate(event.registrationDeadline)}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <FiMapPin className="w-4 h-4 text-brand-500 shrink-0" />
              <span className="truncate">{event.venue}</span>
            </div>
          </div>
        </div>

        {/* Capacity & Actions */}
        <div className="pt-3 border-t border-brand-50 space-y-3">
          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="flex items-center gap-1.5 font-medium text-slate-600">
                <FiUsers className="w-3.5 h-3.5 text-brand-500" />
                {event.registeredCount}/{event.maxCapacity} Registered
              </span>
              <span
                className={`font-semibold ${
                  event.availableSeats > 0 ? 'text-brand-600' : 'text-rose-600'
                }`}
              >
                {event.availableSeats} seats left
              </span>
            </div>
            <div className="w-full h-1.5 bg-brand-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  isFull ? 'bg-rose-500' : 'bg-brand-600'
                }`}
                style={{ width: `${fillPercent}%` }}
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to={`/events/${event._id}`}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-brand-200 text-brand-700 bg-brand-50/50 hover:bg-brand-100 transition-colors"
            >
              View Details
              <FiArrowRight className="w-3.5 h-3.5" />
            </Link>

            {userRole === 'student' && (
              <>
                {isRegistered ? (
                  <span className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <FiCheckCircle className="w-3.5 h-3.5" />
                    Registered
                  </span>
                ) : canRegister ? (
                  <button
                    onClick={() => onRegister?.(event._id)}
                    disabled={registeringId === event._id}
                    className="flex-1 inline-flex items-center justify-center px-3.5 py-2 rounded-xl text-xs font-semibold bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-60 transition-colors shadow-xs shadow-brand-200"
                  >
                    {registeringId === event._id ? 'Registering...' : 'Register Now'}
                  </button>
                ) : (
                  <span className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-100 text-slate-500">
                    <FiAlertCircle className="w-3.5 h-3.5" />
                    {isCancelled
                      ? 'Cancelled'
                      : isPast
                      ? 'Ended'
                      : isFull
                      ? 'Full'
                      : 'Closed'}
                  </span>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventCard;
