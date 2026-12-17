const express = require('express');
const router = express.Router();
const { getMyRegistrations, cancelRegistration } = require('../controllers/registrationController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/my', protect, authorize('student'), getMyRegistrations);
router.delete('/:id', protect, authorize('student', 'admin'), cancelRegistration);

module.exports = router;
