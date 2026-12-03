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
  loginUser,
  getUserProfile,
  registerDriver,
  loginDriver,
  getDriverProfile,
  updateDriverAvailability,
};
