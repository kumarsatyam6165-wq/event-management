import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiBell, FiCalendar, FiCheckCircle, FiAlertTriangle } from 'react-icons/fi';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const Notifications = () => {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadNotifications = async () => {
      try {
        setLoading(true);
        const generated = [];

        const eventsRes = await api.get('/api/events');
        const allEvents = eventsRes.data.events || [];

        if (user?.role === 'student') {
          const myRes = await api.get('/api/registrations/my');
          const myRegs = myRes.data.registrations || [];

          myRegs.forEach((reg) => {
            if (reg.status === 'registered' && reg.event) {
              generated.push({
                id: `reg-${reg._id}`,
                title: `Registration Confirmed: ${reg.event.title}`,
                message: `Your seat is confirmed at ${reg.event.venue}.`,
                date: reg.registeredAt,
                type: 'success',
                link: `/events/${reg.event._id}`,
              });
            }
          });
        }

        allEvents
          .filter((ev) => !ev.isPast && ev.status !== 'cancelled' && !ev.isDeadlinePassed)
          .slice(0, 4)
          .forEach((ev) => {
            generated.push({
              id: `ev-${ev._id}`,
              title: `Upcoming Event: ${ev.title}`,
              message: `${ev.availableSeats} seats left • Register before ${new Date(
                ev.registrationDeadline
              ).toLocaleDateString()}.`,
              date: ev.createdAt,
              type: ev.availableSeats <= 5 ? 'warning' : 'info',
              link: `/events/${ev._id}`,
            });
          });

        setItems(generated);
      } catch {
        setItems([]);
      } finally {
        setLoading(false);
      }
    };

    loadNotifications();
  }, [user]);

  return (
    <DashboardLayout
      title="Notifications"
      subtitle="Live updates on your event registrations and upcoming deadlines"
    >
      <div className="max-w-3xl space-y-3">
        {loading ? (
          <div className="p-8 rounded-2xl bg-white border border-brand-100 text-center text-sm text-slate-500">
            Loading notifications...
          </div>
        ) : items.length === 0 ? (
          <div className="p-10 rounded-2xl bg-white border border-brand-100 text-center">
            <FiBell className="w-8 h-8 text-brand-400 mx-auto mb-2" />
            <p className="font-semibold text-slate-700">You&apos;re all caught up!</p>
          </div>
        ) : (
          items.map((item) => (
            <Link
              key={item.id}
              to={item.link}
              className="block bg-white rounded-2xl border border-brand-100 p-4 sm:p-5 hover:shadow-md hover:shadow-brand-100/50 transition-all"
            >
              <div className="flex items-start gap-3.5">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    item.type === 'success'
                      ? 'bg-emerald-100 text-emerald-600'
                      : item.type === 'warning'
                      ? 'bg-amber-100 text-amber-600'
                      : 'bg-brand-100 text-brand-600'
                  }`}
                >
                  {item.type === 'success' ? (
                    <FiCheckCircle className="w-5 h-5" />
                  ) : item.type === 'warning' ? (
                    <FiAlertTriangle className="w-5 h-5" />
                  ) : (
                    <FiCalendar className="w-5 h-5" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className="text-sm font-bold text-slate-900">{item.title}</h4>
                  <p className="text-xs text-slate-600 mt-1">{item.message}</p>
                </div>
              </div>
            </Link>
          ))
        )}
      </div>
    </DashboardLayout>
  );
};

export default Notifications;
