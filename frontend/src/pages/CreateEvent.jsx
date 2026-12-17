import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { FiArrowLeft } from 'react-icons/fi';
import DashboardLayout from '../components/DashboardLayout';
import EventForm from '../components/EventForm';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const CreateEvent = () => {
  const { id } = useParams(); // Present when editing an existing event
  const isEditMode = Boolean(id);
  const navigate = useNavigate();
  const { getDashboardPath } = useAuth();

  const [initialData, setInitialData] = useState(null);
  const [loading, setLoading] = useState(isEditMode);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isEditMode) return;
    const loadEvent = async () => {
      try {
        const res = await api.get(`/api/events/${id}`);
        setInitialData(res.data.event);
      } catch (err) {
        setError(err.response?.data?.message || 'Could not load event for editing.');
      } finally {
        setLoading(false);
      }
    };
    loadEvent();
  }, [id, isEditMode]);

  const handleSubmit = async (formData) => {
    setSubmitting(true);
    setError('');
    try {
      if (isEditMode) {
        await api.put(`/api/events/${id}`, formData);
      } else {
        await api.post('/api/events', formData);
      }
      navigate(getDashboardPath());
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save event.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout
      title={isEditMode ? 'Edit Event' : 'Create New Event'}
      subtitle={
        isEditMode
          ? 'Update event schedule, venue, capacity, or deadline'
          : 'Publish a new campus event for students to discover and register'
      }
    >
      <button
        onClick={() => navigate(-1)}
        className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-brand-700 hover:text-brand-800"
      >
        <FiArrowLeft className="w-4 h-4" />
        Back
      </button>

      {error && (
        <div className="mb-5 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium">
          {error}
        </div>
      )}

      <div className="bg-white rounded-3xl border border-brand-100 p-6 sm:p-8 shadow-xs max-w-4xl">
        {loading ? (
          <p className="text-sm text-slate-500">Loading event form...</p>
        ) : (
          <EventForm
            initialData={initialData}
            onSubmit={handleSubmit}
            submitting={submitting}
            submitLabel={isEditMode ? 'Update Event' : 'Publish Event'}
          />
        )}
      </div>
    </DashboardLayout>
  );
};

export default CreateEvent;
