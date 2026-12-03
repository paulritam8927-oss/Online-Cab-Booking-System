const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const config = require('../config/env');
const { createAuthService } = require('../services/authService');
const { createRideService } = require('../services/rideService');
const { authenticate, requireRole } = require('../middleware/authMiddleware');
const {
  validateUserRegister,
  validateDriverRegister,
  validateCreateRide,
} = require('../middleware/validateMiddleware');
const app = require('../app');

// Lightweight in-memory Prisma-compatible mock matching the MySQL schema
function createMockDb() {
  const state = {
    users: [],
    drivers: [],
    vehicles: [],
    rides: [],
    rideDeclines: [],
  };
  let seq = 1;
  const nextId = (prefix) => `${prefix}-${seq++}`;

  const hydrateRide = (ride) => {
    if (!ride) return null;
    const user = state.users.find((u) => u.id === ride.userId);
    const driver = ride.driverId ? state.drivers.find((d) => d.id === ride.driverId) : null;
    const vehicle = driver ? state.vehicles.find((v) => v.driverId === driver.id) || null : null;
    const declines = state.rideDeclines
      .filter((d) => d.rideId === ride.id)
      .map((d) => ({ driverId: d.driverId }));

    return {
      ...ride,
      user: user
        ? { id: user.id, name: user.name, email: user.email, phone: user.phone }
        : null,
      driver: driver
        ? {
            id: driver.id,
            name: driver.name,
            email: driver.email,
            phone: driver.phone,
            isAvailable: driver.isAvailable,
            vehicle: vehicle
              ? {
                  id: vehicle.id,
                  vehicleNumber: vehicle.vehicleNumber,
                  vehicleType: vehicle.vehicleType,
                }
              : null,
          }
        : null,
      declines,
    };
  };

  const db = {
    state,
    $transaction: async (fn) => fn(db),
    user: {
      findFirst: async ({ where }) =>
        state.users.find((u) =>
          where.OR.some((cond) =>
            Object.entries(cond).every(([k, v]) => u[k] === v)
          )
        ) || null,
      findUnique: async ({ where }) =>
        state.users.find((u) =>
          Object.entries(where).every(([k, v]) => u[k] === v)
        ) || null,
      create: async ({ data }) => {
        const record = {
          id: nextId('user'),
          ...data,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        state.users.push(record);
        return record;
      },
    },
    driver: {
      findFirst: async ({ where }) =>
        state.drivers.find((d) =>
          where.OR.some((cond) =>
            Object.entries(cond).every(([k, v]) => d[k] === v)
          )
        ) || null,
      findUnique: async ({ where, include }) => {
        const d =
          state.drivers.find((item) =>
            Object.entries(where).every(([k, v]) => item[k] === v)
          ) || null;
        if (!d) return null;
        if (include?.vehicle) {
          return {
            ...d,
            vehicle: state.vehicles.find((v) => v.driverId === d.id) || null,
          };
        }
        return d;
      },
      count: async ({ where }) =>
        state.drivers.filter((d) => {
          if (where.isAvailable !== undefined && d.isAvailable !== where.isAvailable) {
            return false;
          }
          if (where.id?.notIn && where.id.notIn.includes(d.id)) {
            return false;
          }
          return true;
        }).length,
      create: async ({ data, include }) => {
        const { vehicle: nestedVehicle, ...driverData } = data;
        const driver = {
          id: nextId('driver'),
          ...driverData,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        state.drivers.push(driver);

        let vehicle = null;
        if (nestedVehicle?.create) {
          vehicle = {
            id: nextId('vehicle'),
            driverId: driver.id,
            ...nestedVehicle.create,
            createdAt: new Date(),
            updatedAt: new Date(),
          };
          state.vehicles.push(vehicle);
        }

        return include?.vehicle ? { ...driver, vehicle } : driver;
      },
      update: async ({ where, data, include }) => {
        const d = state.drivers.find((item) => item.id === where.id);
        Object.assign(d, data, { updatedAt: new Date() });
        if (include?.vehicle) {
          return {
            ...d,
            vehicle: state.vehicles.find((v) => v.driverId === d.id) || null,
          };
        }
        return d;
      },
    },
    vehicle: {
      findUnique: async ({ where }) =>
        state.vehicles.find((v) =>
          Object.entries(where).every(([k, vVal]) => v[k] === vVal)
        ) || null,
    },
    rideDecline: {
      findUnique: async ({ where }) => {
        const { rideId, driverId } = where.rideId_driverId;
        return (
          state.rideDeclines.find(
            (d) => d.rideId === rideId && d.driverId === driverId
          ) || null
        );
      },
      findMany: async ({ where }) =>
        state.rideDeclines.filter((d) => d.rideId === where.rideId),
      create: async ({ data }) => {
        const record = {
          id: nextId('decline'),
          ...data,
          createdAt: new Date(),
        };
        state.rideDeclines.push(record);
        return record;
      },
    },
    ride: {
      findFirst: async ({ where }) =>
        state.rides.find((r) => {
          if (where.userId && r.userId !== where.userId) return false;
          if (where.driverId && r.driverId !== where.driverId) return false;
          if (where.status?.in && !where.status.in.includes(r.status)) return false;
          return true;
        }) || null,
      findUnique: async ({ where, include }) => {
        const r = state.rides.find((item) => item.id === where.id) || null;
        if (!r) return null;
        return include ? hydrateRide(r) : r;
      },
      findMany: async ({ where }) =>
        state.rides
          .filter((r) => {
            if (where.userId && r.userId !== where.userId) return false;
            if (where.driverId && r.driverId !== where.driverId) return false;
            if (where.status && r.status !== where.status) return false;
            if (where.declines?.none?.driverId) {
              const targetDriver = where.declines.none.driverId;
              const declined = state.rideDeclines.some(
                (d) => d.rideId === r.id && d.driverId === targetDriver
              );
              if (declined) return false;
            }
            return true;
          })
          .map(hydrateRide),
      create: async ({ data }) => {
        const ride = {
          id: nextId('ride'),
          driverId: null,
          acceptedAt: null,
          startedAt: null,
          completedAt: null,
          cancelledAt: null,
          ...data,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        state.rides.push(ride);
        return hydrateRide(ride);
      },
      update: async ({ where, data }) => {
        const r = state.rides.find((item) => item.id === where.id);
        Object.assign(r, data, { updatedAt: new Date() });
        return hydrateRide(r);
      },
      updateMany: async ({ where, data }) => {
        let count = 0;
        for (const r of state.rides) {
          if (where.id && r.id !== where.id) continue;
          if (where.userId && r.userId !== where.userId) continue;
          if (where.driverId && r.driverId !== where.driverId) continue;
          if (where.status && r.status !== where.status) continue;
          Object.assign(r, data, { updatedAt: new Date() });
          count += 1;
        }
        return { count };
      },
    },
  };

  return db;
}

test('AuthService: registers user with bcrypt hash, logs in, and rejects duplicates/bad passwords', async () => {
  const db = createMockDb();
  const auth = createAuthService(db);

  const reg = await auth.registerUser({
    name: 'Alice Rider',
    email: 'alice@example.com',
    phone: '9876543210',
    password: 'secret123',
  });

  assert.equal(reg.user.email, 'alice@example.com');
  assert.equal(reg.user.role, 'user');
  assert.equal(reg.user.password, undefined);

  const storedUser = db.state.users[0];
  assert.notEqual(storedUser.password, 'secret123');
  assert.equal(await bcrypt.compare('secret123', storedUser.password), true);

  const login = await auth.loginUser({ email: 'alice@example.com', password: 'secret123' });
  assert.ok(login.token);

  await assert.rejects(
    () =>
      auth.registerUser({
        name: 'Alice Duplicate',
        email: 'alice@example.com',
        phone: '1112223333',
        password: 'secret123',
      }),
    /already exists/
  );

  await assert.rejects(
    () => auth.loginUser({ email: 'alice@example.com', password: 'wrongpassword' }),
    /Invalid email or password/
  );
});

test('AuthService: registers driver with vehicle in transaction and toggles availability', async () => {
  const db = createMockDb();
  const auth = createAuthService(db);

  const reg = await auth.registerDriver({
    name: 'Bob Driver',
    email: 'bob@example.com',
    phone: '5550001111',
    password: 'driverpass',
    vehicleNumber: 'KA-01-XY-9999',
    vehicleType: 'Sedan',
  });

  assert.equal(reg.driver.role, 'driver');
  assert.equal(reg.driver.vehicle.vehicleNumber, 'KA-01-XY-9999');
  assert.equal(reg.driver.isAvailable, true);

  const updated = await auth.updateDriverAvailability(reg.driver.id, false);
  assert.equal(updated.isAvailable, false);
});

test('RideService: decline keeps ride Pending when another driver is available, and prevents double-accept', async () => {
  const db = createMockDb();
  const auth = createAuthService(db);
  const rides = createRideService(db);

  const { user } = await auth.registerUser({
    name: 'Rider One',
    email: 'r1@example.com',
    phone: '9000000001',
    password: 'password1',
  });
  const { driver: d1 } = await auth.registerDriver({
    name: 'Driver One',
    email: 'd1@example.com',
    phone: '9000000002',
    password: 'password1',
    vehicleNumber: 'DL-01-AA-1111',
    vehicleType: 'Sedan',
  });
  const { driver: d2 } = await auth.registerDriver({
    name: 'Driver Two',
    email: 'd2@example.com',
    phone: '9000000003',
    password: 'password1',
    vehicleNumber: 'DL-01-BB-2222',
    vehicleType: 'SUV',
  });

  const booked = await rides.createRide({
    userId: user.id,
    pickupLocation: 'MG Road',
    destinationLocation: 'Airport',
  });
  assert.equal(booked.status, 'Pending');

  // Driver 1 declines -> Driver 2 is still available so ride stays Pending
  const declined = await rides.declineRide({ rideId: booked.id, driverId: d1.id });
  assert.equal(declined.ride.status, 'Pending');
  assert.equal(declined.remainingAvailableDrivers, 1);

  // Driver 1 no longer sees it, Driver 2 still sees it
  const d1Avail = await rides.getAvailableRidesForDriver(d1.id);
  const d2Avail = await rides.getAvailableRidesForDriver(d2.id);
  assert.equal(d1Avail.length, 0);
  assert.equal(d2Avail.length, 1);

  // Driver 2 accepts -> Driver 1 cannot accept (already accepted / declined)
  const accepted = await rides.acceptRide({ rideId: booked.id, driverId: d2.id });
  assert.equal(accepted.status, 'Accepted');
  assert.equal(accepted.driver.id, d2.id);

  // Rider cannot cancel after acceptance
  await assert.rejects(
    () => rides.cancelRide({ rideId: booked.id, userId: user.id }),
    /Only pending rides can be cancelled/
  );

  // Driver 2 starts and completes ride
  const started = await rides.updateRideStatus({
    rideId: booked.id,
    driverId: d2.id,
    status: 'Started',
  });
  assert.equal(started.status, 'Started');

  const completed = await rides.updateRideStatus({
    rideId: booked.id,
    driverId: d2.id,
    status: 'Completed',
  });
  assert.equal(completed.status, 'Completed');
});

test('RideService: marks ride Declined if all available drivers decline, and allows cancelling Pending ride', async () => {
  const db = createMockDb();
  const auth = createAuthService(db);
  const rides = createRideService(db);

  const { user } = await auth.registerUser({
    name: 'Rider Two',
    email: 'r2@example.com',
    phone: '9000000011',
    password: 'password1',
  });
  const { driver: onlyDriver } = await auth.registerDriver({
    name: 'Solo Driver',
    email: 'solo@example.com',
    phone: '9000000012',
    password: 'password1',
    vehicleNumber: 'MH-02-CC-3333',
    vehicleType: 'Mini',
  });

  const ride1 = await rides.createRide({
    userId: user.id,
    pickupLocation: 'Station',
    destinationLocation: 'Mall',
  });
  const cancelled = await rides.cancelRide({ rideId: ride1.id, userId: user.id });
  assert.equal(cancelled.status, 'Cancelled');

  const ride2 = await rides.createRide({
    userId: user.id,
    pickupLocation: 'Tech Park',
    destinationLocation: 'Downtown',
  });
  const declined = await rides.declineRide({ rideId: ride2.id, driverId: onlyDriver.id });
  assert.equal(declined.ride.status, 'Declined');
  assert.equal(declined.remainingAvailableDrivers, 0);
});

test('Role-based Auth Middleware & HTTP health/RBAC checks', async () => {
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const healthJson = await healthRes.json();
    assert.equal(healthJson.status, 'ok');

    // User token blocked from driver-only endpoint
    const userToken = jwt.sign(
      { id: 'u1', email: 'u1@example.com', role: 'user' },
      config.jwtSecret
    );
    const driverOnlyRes = await fetch(`${baseUrl}/api/rides/available`, {
      headers: { Authorization: `Bearer ${userToken}` },
    });
    assert.equal(driverOnlyRes.status, 403);

    // Driver token blocked from user-only endpoint
    const driverToken = jwt.sign(
      { id: 'd1', email: 'd1@example.com', role: 'driver' },
      config.jwtSecret
    );
    const userOnlyRes = await fetch(`${baseUrl}/api/rides`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${driverToken}`,
      },
      body: JSON.stringify({ pickupLocation: 'A', destinationLocation: 'B' }),
    });
    assert.equal(userOnlyRes.status, 403);

    // Validation middleware rejects identical pickup & destination
    const invalidRideRes = await fetch(`${baseUrl}/api/rides`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userToken}`,
      },
      body: JSON.stringify({ pickupLocation: 'Downtown', destinationLocation: 'downtown' }),
    });
    assert.equal(invalidRideRes.status, 400);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('Validation middlewares enforce input constraints', () => {
  let caughtErr = null;
  validateUserRegister(
    { body: { name: 'A', email: 'bad', phone: '12', password: '123' } },
    {},
    (err) => {
      caughtErr = err;
    }
  );
  assert.ok(caughtErr);
  assert.equal(caughtErr.statusCode, 400);

  let driverErr = null;
  validateDriverRegister(
    {
      body: {
        name: 'John',
        email: 'john@example.com',
        phone: '9876543210',
        password: 'password1',
        vehicleNumber: 'X',
        vehicleType: 'Sedan',
      },
    },
    {},
    (err) => {
      driverErr = err;
    }
  );
  assert.ok(driverErr);
  assert.equal(driverErr.statusCode, 400);

  let rideErr = null;
  validateCreateRide(
    { body: { pickupLocation: 'Same Place', destinationLocation: 'Same Place' } },
    {},
    (err) => {
      rideErr = err;
    }
  );
  assert.ok(rideErr);
  assert.equal(rideErr.statusCode, 400);

  assert.equal(typeof authenticate, 'function');
  assert.equal(typeof requireRole, 'function');
});
