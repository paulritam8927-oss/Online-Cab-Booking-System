const prisma = require('../config/db');
const { AppError } = require('../middleware/errorMiddleware');

const RIDE_INCLUDE = {
  user: {
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
    },
  },
  driver: {
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      isAvailable: true,
      vehicle: {
        select: {
          id: true,
          vehicleNumber: true,
          vehicleType: true,
        },
      },
    },
  },
  declines: {
    select: {
      driverId: true,
    },
  },
};

const formatRide = (ride) => {
  if (!ride) return null;
  const declines = Array.isArray(ride.declines) ? ride.declines : [];
  const { declines: _declines, ...rest } = ride;
  return {
    ...rest,
    declinedDriverIds: declines.map((d) => d.driverId),
    declineCount: declines.length,
  };
};

const createRideService = (db = prisma) => ({
  async createRide({ userId, pickupLocation, destinationLocation }) {
    const activeRide = await db.ride.findFirst({
      where: {
        userId,
        status: { in: ['Pending', 'Accepted', 'Started'] },
      },
    });

    if (activeRide) {
      throw new AppError(
        `You already have an active ride (${activeRide.status}). Please complete or cancel it before booking another.`,
        409
      );
    }

    const ride = await db.ride.create({
      data: {
        userId,
        pickupLocation,
        destinationLocation,
        status: 'Pending',
      },
      include: RIDE_INCLUDE,
    });

    return formatRide(ride);
  },

  async getUserRides(userId) {
    const rides = await db.ride.findMany({
      where: { userId },
      include: RIDE_INCLUDE,
      orderBy: { createdAt: 'desc' },
    });
    return rides.map(formatRide);
  },

  async cancelRide({ rideId, userId }) {
    const updatedRide = await db.$transaction(async (tx) => {
      const result = await tx.ride.updateMany({
        where: {
          id: rideId,
          userId,
          status: 'Pending',
        },
        data: {
          status: 'Cancelled',
          cancelledAt: new Date(),
        },
      });

      if (result.count === 0) {
        const existing = await tx.ride.findUnique({ where: { id: rideId } });
        if (!existing) {
          throw new AppError('Ride not found.', 404);
        }
        if (existing.userId !== userId) {
          throw new AppError('You are not authorized to cancel this ride.', 403);
        }
        throw new AppError(
          `Cannot cancel this ride because its status is already "${existing.status}". Only pending rides can be cancelled.`,
          409
        );
      }

      return tx.ride.findUnique({
        where: { id: rideId },
        include: RIDE_INCLUDE,
      });
    });

    return formatRide(updatedRide);
  },

  async getAvailableRidesForDriver(driverId) {
    const driver = await db.driver.findUnique({
      where: { id: driverId },
      select: { id: true, isAvailable: true },
    });

    if (!driver) {
      throw new AppError('Driver account not found.', 404);
    }

    if (!driver.isAvailable) {
      return [];
    }

    const rides = await db.ride.findMany({
      where: {
        status: 'Pending',
        declines: {
          none: {
            driverId,
          },
        },
      },
      include: RIDE_INCLUDE,
      orderBy: { createdAt: 'desc' },
    });

    return rides.map(formatRide);
  },

  async getDriverRides(driverId) {
    const rides = await db.ride.findMany({
      where: { driverId },
      include: RIDE_INCLUDE,
      orderBy: { createdAt: 'desc' },
    });
    return rides.map(formatRide);
  },

  async acceptRide({ rideId, driverId }) {
    const acceptedRide = await db.$transaction(async (tx) => {
      const driver = await tx.driver.findUnique({
        where: { id: driverId },
        select: { id: true, isAvailable: true },
      });

      if (!driver) {
        throw new AppError('Driver account not found.', 404);
      }
      if (!driver.isAvailable) {
        throw new AppError('Set your availability to Online before accepting rides.', 400);
      }

      const existingActive = await tx.ride.findFirst({
        where: {
          driverId,
          status: { in: ['Accepted', 'Started'] },
        },
      });
      if (existingActive) {
        throw new AppError(
          'You already have an active ride in progress. Complete it before accepting a new ride.',
          409
        );
      }

      const alreadyDeclined = await tx.rideDecline.findUnique({
        where: {
          rideId_driverId: { rideId, driverId },
        },
      });
      if (alreadyDeclined) {
        throw new AppError('You already declined this ride request.', 409);
      }

      // Atomic conditional update prevents two drivers from accepting the same ride concurrently
      const result = await tx.ride.updateMany({
        where: {
          id: rideId,
          status: 'Pending',
        },
        data: {
          driverId,
          status: 'Accepted',
          acceptedAt: new Date(),
        },
      });

      if (result.count === 0) {
        const existing = await tx.ride.findUnique({ where: { id: rideId } });
        if (!existing) {
          throw new AppError('Ride not found.', 404);
        }
        throw new AppError(
          `Ride is no longer available (current status: ${existing.status}).`,
          409
        );
      }

      return tx.ride.findUnique({
        where: { id: rideId },
        include: RIDE_INCLUDE,
      });
    });

    return formatRide(acceptedRide);
  },

  async declineRide({ rideId, driverId }) {
    return db.$transaction(async (tx) => {
      const driver = await tx.driver.findUnique({
        where: { id: driverId },
        select: { id: true, name: true },
      });
      if (!driver) {
        throw new AppError('Driver account not found.', 404);
      }

      const existing = await tx.ride.findUnique({
        where: { id: rideId },
        include: RIDE_INCLUDE,
      });
      if (!existing) {
        throw new AppError('Ride not found.', 404);
      }
      if (existing.status !== 'Pending') {
        throw new AppError(
          `Cannot decline this ride because its status is "${existing.status}".`,
          409
        );
      }

      const alreadyDeclined = await tx.rideDecline.findUnique({
        where: {
          rideId_driverId: { rideId, driverId },
        },
      });
      if (alreadyDeclined) {
        throw new AppError('You have already declined this ride.', 409);
      }

      await tx.rideDecline.create({
        data: { rideId, driverId },
      });

      const allDeclines = await tx.rideDecline.findMany({
        where: { rideId },
        select: { driverId: true },
      });
      const declinedIds = allDeclines.map((d) => d.driverId);

      // Check if any other available drivers remain; if none remain, mark as Declined
      const remainingAvailableDrivers = await tx.driver.count({
        where: {
          isAvailable: true,
          id: { notIn: declinedIds },
        },
      });

      const nextStatus = remainingAvailableDrivers === 0 ? 'Declined' : 'Pending';

      const updated =
        nextStatus !== existing.status
          ? await tx.ride.update({
              where: { id: rideId },
              data: { status: nextStatus },
              include: RIDE_INCLUDE,
            })
          : await tx.ride.findUnique({
              where: { id: rideId },
              include: RIDE_INCLUDE,
            });

      return {
        ride: formatRide(updated),
        driverName: driver.name,
        remainingAvailableDrivers,
      };
    });
  },

  async updateRideStatus({ rideId, driverId, status }) {
    const expectedPrevStatus = status === 'Started' ? 'Accepted' : 'Started';
    const timestampField =
      status === 'Started' ? { startedAt: new Date() } : { completedAt: new Date() };

    const updatedRide = await db.$transaction(async (tx) => {
      const result = await tx.ride.updateMany({
        where: {
          id: rideId,
          driverId,
          status: expectedPrevStatus,
        },
        data: {
          status,
          ...timestampField,
        },
      });

      if (result.count === 0) {
        const existing = await tx.ride.findUnique({ where: { id: rideId } });
        if (!existing) {
          throw new AppError('Ride not found.', 404);
        }
        if (existing.driverId !== driverId) {
          throw new AppError('You are not assigned to this ride.', 403);
        }
        throw new AppError(
          `Cannot transition ride from "${existing.status}" to "${status}".`,
          409
        );
      }

      return tx.ride.findUnique({
        where: { id: rideId },
        include: RIDE_INCLUDE,
      });
    });

    return formatRide(updatedRide);
  },
});

module.exports = {
  createRideService,
  rideService: createRideService(),
};
