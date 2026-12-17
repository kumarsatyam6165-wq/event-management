const express = require('express');
const router = express.Router();
const {
  getAdminOverview,
  getAllUsers,
  createUserByAdmin,
  updateUserByAdmin,
  getAllRegistrations,
  updateEventPermission,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect, authorize('admin'));

router.get('/overview', getAdminOverview);
router.get('/users', getAllUsers);
router.post('/users', createUserByAdmin);
router.put('/users/:id', updateUserByAdmin);
router.get('/registrations', getAllRegistrations);
router.patch('/events/:id/permission', updateEventPermission);

module.exports = router;
