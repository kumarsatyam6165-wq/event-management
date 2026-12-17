const express = require('express');
const router = express.Router();
const {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  registerForEvent,
  getEventRegistrations,
} = require('../controllers/eventController');
const { protect, optionalAuth, authorize } = require('../middleware/authMiddleware');

router.get('/', optionalAuth, getEvents);
router.post('/', protect, authorize('organizer', 'admin'), createEvent);
router.get('/:id', optionalAuth, getEventById);
router.put('/:id', protect, authorize('organizer', 'admin'), updateEvent);
router.post('/:id/register', protect, authorize('student'), registerForEvent);
router.get('/:id/registrations', protect, authorize('organizer', 'admin'), getEventRegistrations);

module.exports = router;
