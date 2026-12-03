const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../config/db');
const config = require('../config/env');
const { AppError } = require('../middleware/errorMiddleware');

const SALT_ROUNDS = 10;

const signToken = (payload) =>
  jwt.sign(payload, config.jwtSecret, { expiresIn: config.jwtExpiresIn });

const sanitizeUser = (user) => {
  if (!user) return null;
  const { password: _password, ...safeUser } = user;
  return { ...safeUser, role: 'user' };
};

const sanitizeDriver = (driver) => {
  if (!driver) return null;
  const { password: _password, ...safeDriver } = driver;
  return { ...safeDriver, role: 'driver' };
};

const createAuthService = (db = prisma) => ({
  async registerUser({ name, email, phone, password }) {
    const existing = await db.user.findFirst({
      where: {
        OR: [{ email }, { phone }],
      },
    });

    if (existing) {
      if (existing.email === email) {
        throw new AppError('A user account with this email already exists.', 409);
      }
      throw new AppError('A user account with this phone number already exists.', 409);
    }

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
    const user = await db.user.create({
      data: {
        name,
        email,
        phone,
        password: hashedPassword,
      },
    });

    const token = signToken({ id: user.id, email: user.email, role: 'user' });
    return { token, user: sanitizeUser(user) };
  },

  async loginUser({ email, password }) {
    const user = await db.user.findUnique({ where: { email } });
    if (!user) {
      throw new AppError('Invalid email or password.', 401);
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      throw new AppError('Invalid email or password.', 401);
    }

    const token = signToken({ id: user.id, email: user.email, role: 'user' });
    return { token, user: sanitizeUser(user) };
  },

  async getUserProfile(userId) {
    const user = await db.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new AppError('User account not found.', 404);
    }
    return sanitizeUser(user);
  },

  async registerDriver({ name, email, phone, password, vehicleNumber, vehicleType }) {
    const [existingDriver, existingVehicle] = await Promise.all([
      db.driver.findFirst({
        where: { OR: [{ email }, { phone }] },
      }),
      db.vehicle.findUnique({
        where: { vehicleNumber },
      }),
    ]);

    if (existingDriver) {
      if (existingDriver.email === email) {
        throw new AppError('A driver account with this email already exists.', 409);
      }
      throw new AppError('A driver account with this phone number already exists.', 409);
    }

    if (existingVehicle) {
      throw new AppError('This vehicle number is already registered.', 409);
    }

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    const driver = await db.$transaction(async (tx) => {
      return tx.driver.create({
        data: {
          name,
          email,
          phone,
          password: hashedPassword,
          isAvailable: true,
          vehicle: {
            create: {
              vehicleNumber,
              vehicleType,
            },
          },
        },
        include: {
          vehicle: true,
        },
      });
    });

    const token = signToken({ id: driver.id, email: driver.email, role: 'driver' });
    return { token, driver: sanitizeDriver(driver) };
  },

  async loginDriver({ email, password }) {
    const driver = await db.driver.findUnique({
      where: { email },
      include: { vehicle: true },
    });

    if (!driver) {
      throw new AppError('Invalid email or password.', 401);
    }

    const isMatch = await bcrypt.compare(password, driver.password);
    if (!isMatch) {
      throw new AppError('Invalid email or password.', 401);
    }

    const token = signToken({ id: driver.id, email: driver.email, role: 'driver' });
    return { token, driver: sanitizeDriver(driver) };
  },

  async getDriverProfile(driverId) {
    const driver = await db.driver.findUnique({
      where: { id: driverId },
      include: { vehicle: true },
    });

    if (!driver) {
      throw new AppError('Driver account not found.', 404);
    }
    return sanitizeDriver(driver);
  },

  async updateDriverAvailability(driverId, isAvailable) {
    if (typeof isAvailable !== 'boolean') {
      throw new AppError('isAvailable must be a boolean value.', 400);
    }

    const driver = await db.driver.update({
      where: { id: driverId },
      data: { isAvailable },
      include: { vehicle: true },
    });

    return sanitizeDriver(driver);
  },
});

module.exports = {
  createAuthService,
  authService: createAuthService(),
};
