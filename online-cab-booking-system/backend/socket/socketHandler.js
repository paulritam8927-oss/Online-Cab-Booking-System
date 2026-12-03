const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const config = require('../config/env');
const prisma = require('../config/db');

let ioInstance = null;

const AVAILABLE_DRIVERS_ROOM = 'drivers:available';

const initSocket = (httpServer) => {
  ioInstance = new Server(httpServer, {
    cors: {
      origin: config.clientUrl,
      methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'],
      credentials: true,
    },
  });

  ioInstance.use((socket, next) => {
    try {
      const rawToken =
        socket.handshake.auth?.token ||
        (socket.handshake.headers.authorization || '').replace(/^Bearer\s+/i, '');

      if (!rawToken) {
        return next(new Error('Authentication token required for socket connection'));
      }

      const decoded = jwt.verify(rawToken, config.jwtSecret);
      if (!decoded?.id || !decoded?.role) {
        return next(new Error('Invalid socket authentication token'));
      }

      socket.auth = {
        id: decoded.id,
        role: decoded.role,
        email: decoded.email,
      };
      return next();
    } catch (_err) {
      return next(new Error('Invalid or expired socket authentication token'));
    }
  });

  ioInstance.on('connection', async (socket) => {
    const { id, role } = socket.auth;

    if (role === 'user') {
      socket.join(`user:${id}`);
    } else if (role === 'driver') {
      socket.join(`driver:${id}`);
      try {
        const driver = await prisma.driver.findUnique({
          where: { id },
          select: { isAvailable: true },
        });
        if (driver?.isAvailable) {
          socket.join(AVAILABLE_DRIVERS_ROOM);
        }
      } catch (err) {
        console.error('[Socket] Failed to check driver availability:', err.message);
      }
    }

    socket.on('disconnect', () => {
      // Rooms are cleaned up automatically by Socket.IO
    });
  });

  return ioInstance;
};

const getIO = () => ioInstance;

const syncDriverRoom = async (driverId, isAvailable) => {
  if (!ioInstance) return;
  try {
    const sockets = await ioInstance.in(`driver:${driverId}`).fetchSockets();
    for (const sock of sockets) {
      if (isAvailable) {
        sock.join(AVAILABLE_DRIVERS_ROOM);
      } else {
        sock.leave(AVAILABLE_DRIVERS_ROOM);
      }
    }
  } catch (err) {
    console.error('[Socket] Failed to sync driver availability room:', err.message);
  }
};

const emitRideCreated = (ride) => {
  if (!ioInstance || !ride) return;
  ioInstance.to(AVAILABLE_DRIVERS_ROOM).emit('ride:new_request', ride);
  ioInstance.to(`user:${ride.userId}`).emit('ride:status_updated', ride);
};

const emitRideAccepted = (ride) => {
  if (!ioInstance || !ride) return;
  ioInstance.to(`user:${ride.userId}`).emit('ride:accepted', ride);
  ioInstance.to(AVAILABLE_DRIVERS_ROOM).emit('ride:unavailable', {
    rideId: ride.id,
    status: ride.status,
    acceptedByDriverId: ride.driverId,
  });
  if (ride.driverId) {
    ioInstance.to(`driver:${ride.driverId}`).emit('ride:status_updated', ride);
  }
};

const emitRideDeclined = ({ ride, driverId, driverName, remainingAvailableDrivers }) => {
  if (!ioInstance || !ride) return;
  ioInstance.to(`user:${ride.userId}`).emit('ride:declined', {
    ride,
    driverName,
    remainingAvailableDrivers,
  });
  if (driverId) {
    ioInstance.to(`driver:${driverId}`).emit('ride:removed_for_driver', { rideId: ride.id });
  }
};

const emitRideStatusUpdated = (ride) => {
  if (!ioInstance || !ride) return;
  ioInstance.to(`user:${ride.userId}`).emit('ride:status_updated', ride);
  if (ride.driverId) {
    ioInstance.to(`driver:${ride.driverId}`).emit('ride:status_updated', ride);
  }
};

const emitRideCancelled = (ride) => {
  if (!ioInstance || !ride) return;
  ioInstance.to(`user:${ride.userId}`).emit('ride:status_updated', ride);
  ioInstance.to(AVAILABLE_DRIVERS_ROOM).emit('ride:cancelled', {
    rideId: ride.id,
    status: ride.status,
  });
};

module.exports = {
  initSocket,
  getIO,
  syncDriverRoom,
  emitRideCreated,
  emitRideAccepted,
  emitRideDeclined,
  emitRideStatusUpdated,
  emitRideCancelled,
};
