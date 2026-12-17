const mongoose = require('mongoose');
const User = require('../models/User');
const Event = require('../models/Event');
const Registration = require('../models/Registration');

/**
 * @desc    Admin platform overview metrics and recent activities
 * @route   GET /api/admin/overview
 * @access  Private (Admin)
 */
const getAdminOverview = async (req, res) => {
  try {
    const [totalUsers, totalStudents, totalOrganizers, totalEvents, activeRegistrations] =
      await Promise.all([
        User.countDocuments(),
        User.countDocuments({ role: 'student' }),
        User.countDocuments({ role: 'organizer' }),
        Event.countDocuments(),
        Registration.countDocuments({ status: 'registered' }),
      ]);

    const upcomingEventsCount = await Event.countDocuments({
      eventDate: { $gte: new Date() },
      status: { $ne: 'cancelled' },
    });

    const recentRegistrations = await Registration.find()
      .populate('student', 'name email')
      .populate('event', 'title eventDate venue')
      .sort({ createdAt: -1 })
      .limit(8);

    return res.status(200).json({
      stats: {
        totalUsers,
        totalStudents,
        totalOrganizers,
        totalEvents,
        upcomingEventsCount,
        totalRegistrations: activeRegistrations,
      },
      recentActivities: recentRegistrations,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to load admin overview.' });
  }
};

/**
 * @desc    List all users (filterable by role or search)
 * @route   GET /api/admin/users
 * @access  Private (Admin)
 */
const getAllUsers = async (req, res) => {
  try {
    const { role, search } = req.query;
    const filter = {};
    if (role && role !== 'all') filter.role = role;
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ name: regex }, { email: regex }, { department: regex }];
    }

    const users = await User.find(filter).select('-password').sort({ createdAt: -1 });
    return res.status(200).json({ users });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to load users.' });
  }
};

/**
 * @desc    Create a new user or organizer account from Admin Dashboard
 * @route   POST /api/admin/users
 * @access  Private (Admin)
 */
const createUserByAdmin = async (req, res) => {
  try {
    const { name, email, password, role, department, phone } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }

    const exists = await User.findOne({ email: email.toLowerCase().trim() });
    if (exists) {
      return res.status(400).json({ message: 'A user with this email already exists.' });
    }

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      role: ['student', 'organizer', 'admin'].includes(role) ? role : 'organizer',
      department: department?.trim() || 'Computer Science & Engineering',
      phone: phone?.trim() || '',
    });

    return res.status(201).json({
      message: `${user.role} account created successfully.`,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
        phone: user.phone,
        isActive: user.isActive,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to create user.' });
  }
};

/**
 * @desc    Update user role or active status
 * @route   PUT /api/admin/users/:id
 * @access  Private (Admin)
 */
const updateUserByAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid user ID format.' });
    }

    const user = await User.findById(id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    if (user._id.toString() === req.user._id.toString() && req.body.isActive === false) {
      return res.status(400).json({ message: 'You cannot deactivate your own admin account.' });
    }

    const { role, isActive, department } = req.body;
    if (role && ['student', 'organizer', 'admin'].includes(role)) {
      user.role = role;
    }
    if (typeof isActive === 'boolean') {
      user.isActive = isActive;
    }
    if (department !== undefined) {
      user.department = department.trim();
    }

    await user.save();
    return res.status(200).json({ message: 'User updated successfully.', user });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to update user.' });
  }
};

/**
 * @desc    Get all registrations across all events
 * @route   GET /api/admin/registrations
 * @access  Private (Admin)
 */
const getAllRegistrations = async (req, res) => {
  try {
    const registrations = await Registration.find()
      .populate('student', 'name email department')
      .populate('event', 'title category venue eventDate status')
      .sort({ registeredAt: -1 });

    return res.status(200).json({ registrations });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to load all registrations.' });
  }
};

/**
 * @desc    Approve/unapprove or update event permission status
 * @route   PATCH /api/admin/events/:id/permission
 * @access  Private (Admin)
 */
const updateEventPermission = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid event ID format.' });
    }

    const event = await Event.findById(id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found.' });
    }

    if (typeof req.body.isApproved === 'boolean') {
      event.isApproved = req.body.isApproved;
    }
    if (req.body.status && ['upcoming', 'cancelled', 'completed'].includes(req.body.status)) {
      event.status = req.body.status;
    }

    await event.save();
    return res.status(200).json({
      message: 'Event permissions updated successfully.',
      event,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to update event permissions.' });
  }
};

module.exports = {
  getAdminOverview,
  getAllUsers,
  createUserByAdmin,
  updateUserByAdmin,
  getAllRegistrations,
  updateEventPermission,
};
