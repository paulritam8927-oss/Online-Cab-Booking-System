const { AppError } = require('./errorMiddleware');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+]?[\d\s\-()]{7,20}$/;
const OTP_REGEX = /^\d{6}$/;

const cleanString = (val) => (typeof val === 'string' ? val.trim() : '');

const validateUserRegister = (req, _res, next) => {
  const name = cleanString(req.body.name);
  const email = cleanString(req.body.email).toLowerCase();
  const phone = cleanString(req.body.phone);
  const password = typeof req.body.password === 'string' ? req.body.password : '';

  if (name.length < 2) {
    return next(new AppError('Name must be at least 2 characters long.', 400));
  }
  if (!EMAIL_REGEX.test(email)) {
    return next(new AppError('Please provide a valid email address.', 400));
  }
  if (!PHONE_REGEX.test(phone)) {
    return next(new AppError('Please provide a valid phone number (7-20 digits).', 400));
  }
  if (password.length < 6) {
    return next(new AppError('Password must be at least 6 characters long.', 400));
  }

  req.body = { name, email, phone, password };
  return next();
};

const validateDriverRegister = (req, _res, next) => {
  const name = cleanString(req.body.name);
  const email = cleanString(req.body.email).toLowerCase();
  const phone = cleanString(req.body.phone);
  const password = typeof req.body.password === 'string' ? req.body.password : '';
  const vehicleNumber = cleanString(req.body.vehicleNumber).toUpperCase();
  const vehicleType = cleanString(req.body.vehicleType);

  if (name.length < 2) {
    return next(new AppError('Name must be at least 2 characters long.', 400));
  }
  if (!EMAIL_REGEX.test(email)) {
    return next(new AppError('Please provide a valid email address.', 400));
  }
  if (!PHONE_REGEX.test(phone)) {
    return next(new AppError('Please provide a valid phone number (7-20 digits).', 400));
  }
  if (password.length < 6) {
    return next(new AppError('Password must be at least 6 characters long.', 400));
  }
  if (vehicleNumber.length < 3) {
    return next(new AppError('Vehicle number must be at least 3 characters long.', 400));
  }
  if (vehicleType.length < 2) {
    return next(new AppError('Please specify a valid vehicle type (e.g., Sedan, SUV, Mini).', 400));
  }

  req.body = { name, email, phone, password, vehicleNumber, vehicleType };
  return next();
};

const validateLogin = (req, _res, next) => {
  const email = cleanString(req.body.email).toLowerCase();
  const password = typeof req.body.password === 'string' ? req.body.password : '';

  if (!EMAIL_REGEX.test(email)) {
    return next(new AppError('Please provide a valid email address.', 400));
  }
  if (!password) {
    return next(new AppError('Password is required.', 400));
  }

  req.body = { email, password };
  return next();
};

const validateOtpVerify = (req, _res, next) => {
  const email = cleanString(req.body.email).toLowerCase();
  const otp = cleanString(req.body.otp);

  if (!EMAIL_REGEX.test(email)) {
    return next(new AppError('Please provide a valid email address.', 400));
  }
  if (!OTP_REGEX.test(otp)) {
    return next(new AppError('Please provide a valid 6-digit OTP.', 400));
  }

  req.body = { email, otp };
  return next();
};

const validateCreateRide = (req, _res, next) => {
  const pickupLocation = cleanString(req.body.pickupLocation);
  const destinationLocation = cleanString(req.body.destinationLocation);

  if (pickupLocation.length < 2) {
    return next(new AppError('Pickup location is required.', 400));
  }
  if (destinationLocation.length < 2) {
    return next(new AppError('Destination location is required.', 400));
  }
  if (pickupLocation.toLowerCase() === destinationLocation.toLowerCase()) {
    return next(new AppError('Pickup and destination locations cannot be the same.', 400));
  }

  req.body = { pickupLocation, destinationLocation };
  return next();
};

const validateRideStatusUpdate = (req, _res, next) => {
  const status = cleanString(req.body.status);
  if (!['Started', 'Completed'].includes(status)) {
    return next(new AppError('Status must be either "Started" or "Completed".', 400));
  }
  req.body.status = status;
  return next();
};

module.exports = {
  validateUserRegister,
  validateDriverRegister,
  validateLogin,
  validateOtpVerify,
  validateCreateRide,
  validateRideStatusUpdate,
};
