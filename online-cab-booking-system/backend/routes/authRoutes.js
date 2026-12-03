const express = require('express');
const {
  registerUser,
  loginUser,
  getUserProfile,
  registerDriver,
  loginDriver,
  getDriverProfile,
  updateDriverAvailability,
} = require('../controllers/authController');
const { authenticate, requireRole } = require('../middleware/authMiddleware');
const {
  validateUserRegister,
  validateDriverRegister,
  validateLogin,
} = require('../middleware/validateMiddleware');

const router = express.Router();

// User authentication & profile
router.post('/user/register', validateUserRegister, registerUser);
router.post('/user/login', validateLogin, loginUser);
router.get('/user/profile', authenticate, requireRole('user'), getUserProfile);

// Driver authentication & profile
router.post('/driver/register', validateDriverRegister, registerDriver);
router.post('/driver/login', validateLogin, loginDriver);
router.get('/driver/profile', authenticate, requireRole('driver'), getDriverProfile);
router.patch(
  '/driver/availability',
  authenticate,
  requireRole('driver'),
  updateDriverAvailability
);

module.exports = router;
