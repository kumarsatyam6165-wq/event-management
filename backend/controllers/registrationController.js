const mongoose = require('mongoose');
const Registration = require('../models/Registration');
const Event = require('../models/Event');

/**
 * @desc    Get current student's own registrations
 * @route   GET /api/registrations/my
 * @access  Private (Student)
 */
const getMyRegistrations = async (req, res) => {
  try {
    const registrations = await Registration.find({ student: req.user._id })
      .populate({
        path: 'event',
        populate: { path: 'organizer', select: 'name email' },
      })
      .sort({ registeredAt: -1 });

    // Attach active seat counts per event so UI can show seat info cleanly
    const eventIds = registrations.filter((r) => r.event).map((r) => r.event._id);
    const counts = await Registration.aggregate([
      { $match: { event: { $in: eventIds }, status: 'registered' } },
      { $group: { _id: '$event', count: { $sum: 1 } } },
    ]);
    const countMap = {};
    counts.forEach((c) => {
      countMap[c._id.toString()] = c.count;
    });

    const formatted = registrations
      .filter((r) => r.event)
      .map((reg) => {
        const obj = reg.toObject();
        const ev = obj.event;
        const regCount = countMap[ev._id.toString()] || 0;
        return {
          ...obj,
          event: {
            ...ev,
            registeredCount: regCount,
            availableSeats: Math.max(0, ev.maxCapacity - regCount),
          },
        };
      });

    return res.status(200).json({ registrations: formatted });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to load your registrations.' });
  }
};

/**
 * @desc    Cancel a student's registration when permitted
 * @route   DELETE /api/registrations/:id
 * @access  Private (Owner Student or Admin)
 */
const cancelRegistration = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid registration ID format.' });
    }

    const registration = await Registration.findById(id).populate('event');
    if (!registration) {
      return res.status(404).json({ message: 'Registration record not found.' });
    }

    if (
      req.user.role !== 'admin' &&
      registration.student.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: 'You can only cancel your own registrations.' });
    }

    if (registration.status === 'cancelled') {
      return res.status(400).json({ message: 'This registration has already been cancelled.' });
    }

    if (registration.event && new Date(registration.event.eventDate) < new Date()) {
      return res.status(400).json({
        message: 'Cannot cancel registration for an event that has already taken place.',
      });
    }

    registration.status = 'cancelled';
    registration.cancelledAt = new Date();
    await registration.save();

    return res.status(200).json({
      message: 'Registration cancelled successfully.',
      registration,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to cancel registration.' });
  }
};

module.exports = { getMyRegistrations, cancelRegistration };
