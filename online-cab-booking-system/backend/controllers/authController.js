const { authService } = require('../services/authService');
const { syncDriverRoom } = require('../socket/socketHandler');

const registerUser = async (req, res, next) => {
  try {
    const result = await authService.registerUser(req.body);
    res.status(201).json({
      success: true,
      message: 'User registered successfully.',
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

const requestUserRegisterOtp = async (req, res, next) => {
  try {
    const result = await authService.requestUserRegisterOtp(req.body);
    res.status(200).json({
      success: true,
      message: result.emailSent
        ? 'OTP has been sent to your email address.'
        : 'OTP generated successfully.',
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

const verifyUserRegisterOtp = async (req, res, next) => {
  try {
    const result = await authService.verifyUserRegisterOtp(req.body);
    res.status(201).json({
      success: true,
      message: 'OTP verified. User registered successfully.',
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

const loginUser = async (req, res, next) => {
  try {
    const result = await authService.loginUser(req.body);
    res.status(200).json({
      success: true,
      message: 'User logged in successfully.',
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

const requestUserLoginOtp = async (req, res, next) => {
  try {
    const result = await authService.requestUserLoginOtp(req.body);
    res.status(200).json({
      success: true,
      message: result.emailSent
        ? 'OTP has been sent to your email address.'
        : 'OTP generated successfully.',
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

const verifyUserLoginOtp = async (req, res, next) => {
  try {
    const result = await authService.verifyUserLoginOtp(req.body);
    res.status(200).json({
      success: true,
      message: 'OTP verified. User logged in successfully.',
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

const getUserProfile = async (req, res, next) => {
  try {
    const user = await authService.getUserProfile(req.auth.id);
    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (err) {
    next(err);
  }
};

const registerDriver = async (req, res, next) => {
  try {
    const result = await authService.registerDriver(req.body);
    res.status(201).json({
      success: true,
      message: 'Driver registered successfully.',
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

const requestDriverRegisterOtp = async (req, res, next) => {
  try {
    const result = await authService.requestDriverRegisterOtp(req.body);
    res.status(200).json({
      success: true,
      message: result.emailSent
        ? 'OTP has been sent to your email address.'
        : 'OTP generated successfully.',
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

const verifyDriverRegisterOtp = async (req, res, next) => {
  try {
    const result = await authService.verifyDriverRegisterOtp(req.body);
    res.status(201).json({
      success: true,
      message: 'OTP verified. Driver registered successfully.',
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

const loginDriver = async (req, res, next) => {
  try {
    const result = await authService.loginDriver(req.body);
    res.status(200).json({
      success: true,
      message: 'Driver logged in successfully.',
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

const requestDriverLoginOtp = async (req, res, next) => {
  try {
    const result = await authService.requestDriverLoginOtp(req.body);
    res.status(200).json({
      success: true,
      message: result.emailSent
        ? 'OTP has been sent to your email address.'
        : 'OTP generated successfully.',
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

const verifyDriverLoginOtp = async (req, res, next) => {
  try {
    const result = await authService.verifyDriverLoginOtp(req.body);
    res.status(200).json({
      success: true,
      message: 'OTP verified. Driver logged in successfully.',
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

const getDriverProfile = async (req, res, next) => {
  try {
    const driver = await authService.getDriverProfile(req.auth.id);
    res.status(200).json({
      success: true,
      data: driver,
    });
  } catch (err) {
    next(err);
  }
};

const updateDriverAvailability = async (req, res, next) => {
  try {
    const driver = await authService.updateDriverAvailability(
      req.auth.id,
      req.body.isAvailable
    );
    await syncDriverRoom(driver.id, driver.isAvailable);
    res.status(200).json({
      success: true,
      message: `Availability updated to ${driver.isAvailable ? 'Online' : 'Offline'}.`,
      data: driver,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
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
};
