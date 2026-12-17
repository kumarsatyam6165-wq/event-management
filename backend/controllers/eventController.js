const mongoose = require('mongoose');
const Event = require('../models/Event');
const Registration = require('../models/Registration');

/**
 * Enrich event documents with live registration counts, available seats,
 * computed timeframe status, and the current user's registration info.
 */
const enrichEvents = async (events, currentUser) => {
  if (!events.length) return [];

  const eventIds = events.map((ev) => ev._id);

  // Aggregate active ('registered') count per event
  const counts = await Registration.aggregate([
    { $match: { event: { $in: eventIds }, status: 'registered' } },
    { $group: { _id: '$event', count: { $sum: 1 } } },
  ]);

  const countMap = {};
  counts.forEach((item) => {
    countMap[item._id.toString()] = item.count;
  });

  // If authenticated, check which events the user is registered for
  let userRegMap = {};
  if (currentUser) {
    const userRegs = await Registration.find({
      event: { $in: eventIds },
      student: currentUser._id,
    });
    userRegs.forEach((reg) => {
      userRegMap[reg.event.toString()] = reg;
    });
  }

  const now = new Date();

  return events.map((ev) => {
    const obj = ev.toObject ? ev.toObject() : ev;
    const registeredCount = countMap[obj._id.toString()] || 0;
    const availableSeats = Math.max(0, obj.maxCapacity - registeredCount);
    const isPast = new Date(obj.eventDate) < now;
    const isDeadlinePassed = new Date(obj.registrationDeadline) < now;
    const isFull = availableSeats === 0;
    const userReg = userRegMap[obj._id.toString()] || null;

    let computedStatus = obj.status;
    if (obj.status !== 'cancelled' && isPast) {
      computedStatus = 'completed';
    }

    return {
      ...obj,
      registeredCount,
      availableSeats,
      isPast,
      isDeadlinePassed,
      isFull,
      computedStatus,
      myRegistration: userReg
        ? {
            _id: userReg._id,
            status: userReg.status,
            registeredAt: userReg.registeredAt,
          }
        : null,
    };
  });
};

/**
 * @desc    List events with search, category, date, and upcoming/past filters
 * @route   GET /api/events
 * @access  Public (optional auth to attach myRegistration)
 */
const getEvents = async (req, res) => {
  try {
    const { search, category, date, timeframe, mine } = req.query;
    const filter = {};

    // Non-admin/non-owner users only see approved events
    if (!req.user || req.user.role === 'student') {
      filter.isApproved = true;
    } else if (req.user.role === 'organizer' && mine === 'true') {
      filter.organizer = req.user._id;
    } else if (req.user.role === 'organizer') {
      filter.$or = [{ isApproved: true }, { organizer: req.user._id }];
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$and = filter.$and || [];
      filter.$and.push({
        $or: [{ title: regex }, { description: regex }, { venue: regex }],
      });
    }

    if (category && category !== 'All') {
      filter.category = category;
    }

    if (date) {
      const start = new Date(date);
      if (!isNaN(start.getTime())) {
        start.setUTCHours(0, 0, 0, 0);
        const end = new Date(start);
        end.setUTCDate(end.getUTCDate() + 1);
        filter.eventDate = { $gte: start, $lt: end };
      }
    } else if (timeframe === 'upcoming') {
      filter.eventDate = { $gte: new Date() };
      filter.status = { $ne: 'cancelled' };
    } else if (timeframe === 'past') {
      filter.eventDate = { $lt: new Date() };
    }

    const sortOrder = timeframe === 'past' ? { eventDate: -1 } : { eventDate: 1 };
    const events = await Event.find(filter)
      .populate('organizer', 'name email department')
      .sort(sortOrder);

    const enriched = await enrichEvents(events, req.user);
    return res.status(200).json({ events: enriched });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch events.' });
  }
};

/**
 * @desc    Get single event details by ID
 * @route   GET /api/events/:id
 * @access  Public (optional auth)
 */
const getEventById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid event ID format.' });
    }

    const event = await Event.findById(id).populate('organizer', 'name email department');
    if (!event) {
      return res.status(404).json({ message: 'Event not found.' });
    }

    const [enriched] = await enrichEvents([event], req.user);
    return res.status(200).json({ event: enriched });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to load event details.' });
  }
};

/**
 * @desc    Create a new college event
 * @route   POST /api/events
 * @access  Private (Organizer, Admin)
 */
const createEvent = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      venue,
      eventDate,
      eventTime,
      registrationDeadline,
      maxCapacity,
      imageUrl,
    } = req.body;

    if (!title || !description || !venue || !eventDate || !registrationDeadline || !maxCapacity) {
      return res.status(400).json({
        message: 'Title, description, venue, event date, registration deadline, and max capacity are required.',
      });
    }

    const parsedEventDate = new Date(eventDate);
    const parsedDeadline = new Date(registrationDeadline);
    const capacityNum = Number(maxCapacity);

    if (isNaN(parsedEventDate.getTime()) || isNaN(parsedDeadline.getTime())) {
      return res.status(400).json({ message: 'Please provide valid dates for event date and deadline.' });
    }

    if (parsedDeadline > parsedEventDate) {
      return res.status(400).json({
        message: 'Registration deadline cannot be after the event date.',
      });
    }

    if (!Number.isInteger(capacityNum) || capacityNum < 1) {
      return res.status(400).json({ message: 'Maximum capacity must be a whole number of at least 1.' });
    }

    const event = await Event.create({
      title: title.trim(),
      description: description.trim(),
      category: category || 'Technical',
      venue: venue.trim(),
      eventDate: parsedEventDate,
      eventTime: eventTime?.trim() || '10:00 AM - 04:00 PM',
      registrationDeadline: parsedDeadline,
      maxCapacity: capacityNum,
      imageUrl:
        imageUrl?.trim() ||
        'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1000&q=80',
      organizer: req.user._id,
      organizerName: req.user.name,
      status: 'upcoming',
      isApproved: true,
    });

    const [enriched] = await enrichEvents([event], req.user);
    return res.status(201).json({
      message: 'Event created successfully.',
      event: enriched,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to create event.' });
  }
};

/**
 * @desc    Update or cancel an event
 * @route   PUT /api/events/:id
 * @access  Private (Authorized Organizer or Admin)
 */
const updateEvent = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid event ID format.' });
    }

    const event = await Event.findById(id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found.' });
    }

    // Ensure organizer only edits their own events; admin can edit any
    if (
      req.user.role !== 'admin' &&
      event.organizer.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        message: 'You are not authorized to modify this event.',
      });
    }

    const {
      title,
      description,
      category,
      venue,
      eventDate,
      eventTime,
      registrationDeadline,
      maxCapacity,
      imageUrl,
      status,
    } = req.body;

    const nextEventDate = eventDate ? new Date(eventDate) : event.eventDate;
    const nextDeadline = registrationDeadline
      ? new Date(registrationDeadline)
      : event.registrationDeadline;

    if (isNaN(nextEventDate.getTime()) || isNaN(nextDeadline.getTime())) {
      return res.status(400).json({ message: 'Invalid date value provided.' });
    }

    if (nextDeadline > nextEventDate) {
      return res.status(400).json({
        message: 'Registration deadline cannot be after the event date.',
      });
    }

    if (maxCapacity !== undefined) {
      const capacityNum = Number(maxCapacity);
      if (!Number.isInteger(capacityNum) || capacityNum < 1) {
        return res.status(400).json({ message: 'Maximum capacity must be at least 1.' });
      }
      const activeCount = await Registration.countDocuments({
        event: event._id,
        status: 'registered',
      });
      if (capacityNum < activeCount) {
        return res.status(400).json({
          message: `Cannot reduce capacity below current active registrations (${activeCount}).`,
        });
      }
      event.maxCapacity = capacityNum;
    }

    if (title !== undefined) event.title = title.trim();
    if (description !== undefined) event.description = description.trim();
    if (category !== undefined) event.category = category;
    if (venue !== undefined) event.venue = venue.trim();
    if (eventDate !== undefined) event.eventDate = nextEventDate;
    if (eventTime !== undefined) event.eventTime = eventTime.trim();
    if (registrationDeadline !== undefined) event.registrationDeadline = nextDeadline;
    if (imageUrl !== undefined && imageUrl.trim()) event.imageUrl = imageUrl.trim();
    if (status !== undefined && ['upcoming', 'cancelled', 'completed'].includes(status)) {
      event.status = status;
    }

    await event.save();
    const populated = await Event.findById(event._id).populate('organizer', 'name email department');
    const [enriched] = await enrichEvents([populated], req.user);

    return res.status(200).json({
      message: event.status === 'cancelled' ? 'Event has been cancelled.' : 'Event updated successfully.',
      event: enriched,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to update event.' });
  }
};

/**
 * @desc    Register current student for an event
 * @route   POST /api/events/:id/register
 * @access  Private (Student)
 */
const registerForEvent = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid event ID format.' });
    }

    const event = await Event.findById(id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found.' });
    }

    if (!event.isApproved) {
      return res.status(403).json({ message: 'This event is currently pending admin approval.' });
    }

    if (event.status === 'cancelled') {
      return res.status(400).json({ message: 'Cannot register because this event has been cancelled.' });
    }

    const now = new Date();
    if (new Date(event.eventDate) < now) {
      return res.status(400).json({ message: 'Cannot register for an event that has already passed.' });
    }

    if (new Date(event.registrationDeadline) < now) {
      return res.status(400).json({ message: 'Registration deadline has already passed.' });
    }

    const existingReg = await Registration.findOne({
      event: event._id,
      student: req.user._id,
    });

    if (existingReg && existingReg.status === 'registered') {
      return res.status(400).json({ message: 'You are already registered for this event.' });
    }

    const activeCount = await Registration.countDocuments({
      event: event._id,
      status: 'registered',
    });

    if (activeCount >= event.maxCapacity) {
      return res.status(400).json({ message: 'This event is already full. No seats available.' });
    }

    let registration;
    if (existingReg && existingReg.status === 'cancelled') {
      existingReg.status = 'registered';
      existingReg.registeredAt = new Date();
      existingReg.cancelledAt = null;
      registration = await existingReg.save();
    } else {
      registration = await Registration.create({
        event: event._id,
        student: req.user._id,
        status: 'registered',
      });
    }

    return res.status(201).json({
      message: 'Successfully registered for the event!',
      registration,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Duplicate registration is not allowed.' });
    }
    return res.status(500).json({ message: error.message || 'Failed to register for event.' });
  }
};

/**
 * @desc    View registered students for an event (supports search by name or email)
 * @route   GET /api/events/:id/registrations
 * @access  Private (Authorized Organizer or Admin)
 */
const getEventRegistrations = async (req, res) => {
  try {
    const { id } = req.params;
    const { search } = req.query;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid event ID format.' });
    }

    const event = await Event.findById(id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found.' });
    }

    if (
      req.user.role !== 'admin' &&
      event.organizer.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        message: 'You are not authorized to view attendees for this event.',
      });
    }

    let registrations = await Registration.find({ event: event._id })
      .populate('student', 'name email department phone')
      .sort({ registeredAt: -1 });

    // Filter by student name or email if search query is provided
    if (search && search.trim()) {
      const term = search.trim().toLowerCase();
      registrations = registrations.filter(
        (reg) =>
          reg.student &&
          (reg.student.name.toLowerCase().includes(term) ||
            reg.student.email.toLowerCase().includes(term))
      );
    }

    const activeRegistrationsCount = await Registration.countDocuments({
      event: event._id,
      status: 'registered',
    });

    return res.status(200).json({
      event: {
        _id: event._id,
        title: event.title,
        maxCapacity: event.maxCapacity,
        registeredCount: activeRegistrationsCount,
        availableSeats: Math.max(0, event.maxCapacity - activeRegistrationsCount),
        status: event.status,
      },
      totalRegistrations: activeRegistrationsCount,
      availableSeats: Math.max(0, event.maxCapacity - activeRegistrationsCount),
      registrations,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch event registrations.' });
  }
};

module.exports = {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  registerForEvent,
  getEventRegistrations,
};
