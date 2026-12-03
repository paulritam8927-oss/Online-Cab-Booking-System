const jwt = require('jsonwebtoken');
const config = require('../config/env');
const { AppError } = require('./errorMiddleware');

const authenticate = (req, _res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new AppError('Authentication required. Please provide a valid token.', 401));
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, config.jwtSecret);
    if (!decoded || !decoded.id || !decoded.role) {
      return next(new AppError('Invalid authentication token payload.', 401));
    }
    req.auth = {
      id: decoded.id,
      role: decoded.role,
      email: decoded.email,
    };
    return next();
  } catch (err) {
    return next(new AppError('Invalid or expired authentication token.', 401));
  }
};

const requireRole = (...allowedRoles) => (req, _res, next) => {
  if (!req.auth) {
    return next(new AppError('Authentication required.', 401));
  }
  if (!allowedRoles.includes(req.auth.role)) {
    return next(
      new AppError(
        `Access denied. This endpoint is restricted to ${allowedRoles.join(' or ')} accounts.`,
        403
      )
    );
  }
  return next();
};

module.exports = {
  authenticate,
  requireRole,
};
