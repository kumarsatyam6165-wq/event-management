import { useState, useEffect } from 'react';
import { FiCalendar, FiMapPin, FiUsers, FiImage, FiTag, FiClock } from 'react-icons/fi';

const CATEGORIES = ['Technical', 'Workshop', 'Cultural', 'Hackathon', 'Sports', 'Seminar', 'Other'];

const SAMPLE_IMAGES = [
  {
    label: 'Tech Workshop',
    url: 'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&w=1000&q=80',
  },
  {
    label: 'Cultural Fest',
    url: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1000&q=80',
  },
  {
    label: 'Hackathon',
    url: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1000&q=80',
  },
  {
    label: 'Seminar',
    url: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=1000&q=80',
  },
];

const toDateInput = (value) => {
  if (!value) return '';
  const d = new Date(value);
  if (isNaN(d.getTime())) return '';
  return d.toISOString().split('T')[0];
};

const EventForm = ({ initialData = null, onSubmit, submitting, submitLabel = 'Create Event' }) => {
  const [form, setForm] = useState({
    title: '',
    description: '',
    venue: '',
    eventDate: '',
    eventTime: '10:00 AM - 04:00 PM',
    registrationDeadline: '',
    maxCapacity: 50,
    category: 'Technical',
    imageUrl: SAMPLE_IMAGES[0].url,
  });
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialData) {
      setForm({
        title: initialData.title || '',
        description: initialData.description || '',
        venue: initialData.venue || '',
        eventDate: toDateInput(initialData.eventDate),
        eventTime: initialData.eventTime || '10:00 AM - 04:00 PM',
        registrationDeadline: toDateInput(initialData.registrationDeadline),
        maxCapacity: initialData.maxCapacity || 50,
        category: initialData.category || 'Technical',
        imageUrl: initialData.imageUrl || SAMPLE_IMAGES[0].url,
      });
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!form.title.trim() || !form.description.trim() || !form.venue.trim()) {
      setError('Please fill in title, description, and venue.');
      return;
    }
    if (!form.eventDate || !form.registrationDeadline) {
      setError('Please choose both event date and registration deadline.');
      return;
    }
    if (new Date(form.registrationDeadline) > new Date(form.eventDate)) {
      setError('Registration deadline cannot be later than the event date.');
      return;
    }
    if (Number(form.maxCapacity) < 1) {
      setError('Maximum capacity must be at least 1.');
      return;
    }

    onSubmit({
      ...form,
      maxCapacity: Number(form.maxCapacity),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="md:col-span-2">
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">
            Event Title *
          </label>
          <input
            type="text"
            name="title"
            value={form.title}
            onChange={handleChange}
            placeholder="e.g., Full-Stack React & Node Workshop"
            className="w-full px-4 py-2.5 rounded-xl border border-brand-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
            required
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">
            Description *
          </label>
          <textarea
            name="description"
            rows={4}
            value={form.description}
            onChange={handleChange}
            placeholder="Describe what students will learn or experience at this event..."
            className="w-full px-4 py-2.5 rounded-xl border border-brand-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">
            <span className="inline-flex items-center gap-1.5">
              <FiTag className="text-brand-600" /> Category *
            </span>
          </label>
          <select
            name="category"
            value={form.category}
            onChange={handleChange}
            className="w-full px-4 py-2.5 rounded-xl border border-brand-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">
            <span className="inline-flex items-center gap-1.5">
              <FiMapPin className="text-brand-600" /> Venue *
            </span>
          </label>
          <input
            type="text"
            name="venue"
            value={form.venue}
            onChange={handleChange}
            placeholder="e.g., Main Auditorium / Tech Lab A"
            className="w-full px-4 py-2.5 rounded-xl border border-brand-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">
            <span className="inline-flex items-center gap-1.5">
              <FiCalendar className="text-brand-600" /> Event Date *
            </span>
          </label>
          <input
            type="date"
            name="eventDate"
            value={form.eventDate}
            onChange={handleChange}
            className="w-full px-4 py-2.5 rounded-xl border border-brand-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">
            <span className="inline-flex items-center gap-1.5">
              <FiClock className="text-brand-600" /> Event Time
            </span>
          </label>
          <input
            type="text"
            name="eventTime"
            value={form.eventTime}
            onChange={handleChange}
            placeholder="10:00 AM - 04:00 PM"
            className="w-full px-4 py-2.5 rounded-xl border border-brand-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">
            <span className="inline-flex items-center gap-1.5">
              <FiCalendar className="text-brand-600" /> Registration Deadline *
            </span>
          </label>
          <input
            type="date"
            name="registrationDeadline"
            value={form.registrationDeadline}
            onChange={handleChange}
            className="w-full px-4 py-2.5 rounded-xl border border-brand-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">
            <span className="inline-flex items-center gap-1.5">
              <FiUsers className="text-brand-600" /> Maximum Capacity *
            </span>
          </label>
          <input
            type="number"
            name="maxCapacity"
            min={1}
            value={form.maxCapacity}
            onChange={handleChange}
            className="w-full px-4 py-2.5 rounded-xl border border-brand-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
            required
          />
        </div>

        <div className="md:col-span-2 space-y-2.5">
          <label className="block text-sm font-semibold text-slate-700">
            <span className="inline-flex items-center gap-1.5">
              <FiImage className="text-brand-600" /> Event Banner Image URL
            </span>
          </label>
          <input
            type="url"
            name="imageUrl"
            value={form.imageUrl}
            onChange={handleChange}
            placeholder="https://images.unsplash.com/..."
            className="w-full px-4 py-2.5 rounded-xl border border-brand-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-xs text-slate-500">Quick presets:</span>
            {SAMPLE_IMAGES.map((img) => (
              <button
                key={img.label}
                type="button"
                onClick={() => setForm((prev) => ({ ...prev, imageUrl: img.url }))}
                className="px-2.5 py-1 rounded-lg text-xs font-medium bg-brand-50 text-brand-700 hover:bg-brand-100 transition-colors"
              >
                {img.label}
              </button>
            ))}
          </div>
          {form.imageUrl && (
            <div className="mt-2 rounded-xl overflow-hidden border border-brand-100 h-40 bg-brand-50">
              <img
                src={form.imageUrl}
                alt="Event banner preview"
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            </div>
          )}
        </div>
      </div>

      <div className="flex justify-end pt-2">
        <button
          type="submit"
          disabled={submitting}
          className="px-6 py-3 rounded-xl bg-brand-600 text-white font-semibold text-sm hover:bg-brand-700 disabled:opacity-60 transition-colors shadow-sm shadow-brand-200"
        >
          {submitting ? 'Saving Event...' : submitLabel}
        </button>
      </div>
    </form>
  );
};

export default EventForm;
