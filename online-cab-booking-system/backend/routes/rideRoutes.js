const express = require('express');
const {
  bookRide,
  getUserRideHistory,
  cancelUserRide,
  getAvailableRides,
  getDriverRides,
  acceptRide,
  declineRide,
  updateRideStatus,
} = require('../controllers/rideController');
const { authenticate, requireRole } = require('../middleware/authMiddleware');
const {
  validateCreateRide,
  validateRideStatusUpdate,
} = require('../middleware/validateMiddleware');

const router = express.Router();

// All ride endpoints require authentication
router.use(authenticate);

// User-only endpoints
router.post('/', requireRole('user'), validateCreateRide, bookRide);
router.get('/user/history', requireRole('user'), getUserRideHistory);
router.patch('/:id/cancel', requireRole('user'), cancelUserRide);

// Driver-only endpoints
router.get('/available', requireRole('driver'), getAvailableRides);
router.get('/driver/history', requireRole('driver'), getDriverRides);
router.patch('/:id/accept', requireRole('driver'), acceptRide);
router.patch('/:id/decline', requireRole('driver'), declineRide);
router.patch('/:id/status', requireRole('driver'), validateRideStatusUpdate, updateRideStatus);

module.exports = router;
