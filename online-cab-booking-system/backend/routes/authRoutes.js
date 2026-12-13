const express = require('express');
const {
  registerUser,
  requestUserRegisterOtp,
  verifyUserRegisterOtp,
  loginUser,
  requestUserLoginOtp,
  verifyUserLoginOtp,
  getUserProfile,
  registerDriver,
  requestDriverRegisterOtp,
  verifyDriverRegisterOtp,
  loginDriver,
  requestDriverLoginOtp,
  verifyDriverLoginOtp,
  getDriverProfile,
  updateDriverAvailability,
} = require('../controllers/authController');
const { authenticate, requireRole } = require('../middleware/authMiddleware');
const {
  validateUserRegister,
  validateDriverRegister,
  validateLogin,
  validateOtpVerify,
} = require('../middleware/validateMiddleware');

const router = express.Router();

// User authentication & profile
router.post('/user/register', validateUserRegister, registerUser);
router.post('/user/register/request-otp', validateUserRegister, requestUserRegisterOtp);
router.post('/user/register/verify-otp', validateOtpVerify, verifyUserRegisterOtp);
router.post('/user/login', validateLogin, loginUser);
router.post('/user/login/request-otp', validateLogin, requestUserLoginOtp);
router.post('/user/login/verify-otp', validateOtpVerify, verifyUserLoginOtp);
router.get('/user/profile', authenticate, requireRole('user'), getUserProfile);

// Driver authentication & profile
router.post('/driver/register', validateDriverRegister, registerDriver);
router.post('/driver/register/request-otp', validateDriverRegister, requestDriverRegisterOtp);
router.post('/driver/register/verify-otp', validateOtpVerify, verifyDriverRegisterOtp);
router.post('/driver/login', validateLogin, loginDriver);
router.post('/driver/login/request-otp', validateLogin, requestDriverLoginOtp);
router.post('/driver/login/verify-otp', validateOtpVerify, verifyDriverLoginOtp);
router.get('/driver/profile', authenticate, requireRole('driver'), getDriverProfile);
router.patch(
  '/driver/availability',
  authenticate,
  requireRole('driver'),
  updateDriverAvailability
);

module.exports = router;
