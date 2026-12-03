const { rideService } = require('../services/rideService');
const {
  emitRideCreated,
  emitRideAccepted,
  emitRideDeclined,
  emitRideStatusUpdated,
  emitRideCancelled,
} = require('../socket/socketHandler');

const bookRide = async (req, res, next) => {
  try {
    const ride = await rideService.createRide({
      userId: req.auth.id,
      pickupLocation: req.body.pickupLocation,
      destinationLocation: req.body.destinationLocation,
    });

    emitRideCreated(ride);

    res.status(201).json({
      success: true,
      message: 'Ride booked successfully. Looking for nearby drivers.',
      data: ride,
    });
  } catch (err) {
    next(err);
  }
};

const getUserRideHistory = async (req, res, next) => {
  try {
    const rides = await rideService.getUserRides(req.auth.id);
    res.status(200).json({
      success: true,
      data: rides,
    });
  } catch (err) {
    next(err);
  }
};

const cancelUserRide = async (req, res, next) => {
  try {
    const ride = await rideService.cancelRide({
      rideId: req.params.id,
      userId: req.auth.id,
    });

    emitRideCancelled(ride);

    res.status(200).json({
      success: true,
      message: 'Ride cancelled successfully.',
      data: ride,
    });
  } catch (err) {
    next(err);
  }
};

const getAvailableRides = async (req, res, next) => {
  try {
    const rides = await rideService.getAvailableRidesForDriver(req.auth.id);
    res.status(200).json({
      success: true,
      data: rides,
    });
  } catch (err) {
    next(err);
  }
};

const getDriverRides = async (req, res, next) => {
  try {
    const rides = await rideService.getDriverRides(req.auth.id);
    res.status(200).json({
      success: true,
      data: rides,
    });
  } catch (err) {
    next(err);
  }
};

const acceptRide = async (req, res, next) => {
  try {
    const ride = await rideService.acceptRide({
      rideId: req.params.id,
      driverId: req.auth.id,
    });

    emitRideAccepted(ride);

    res.status(200).json({
      success: true,
      message: 'Ride accepted successfully.',
      data: ride,
    });
  } catch (err) {
    next(err);
  }
};

const declineRide = async (req, res, next) => {
  try {
    const result = await rideService.declineRide({
      rideId: req.params.id,
      driverId: req.auth.id,
    });

    emitRideDeclined({
      ride: result.ride,
      driverId: req.auth.id,
      driverName: result.driverName,
      remainingAvailableDrivers: result.remainingAvailableDrivers,
    });

    res.status(200).json({
      success: true,
      message:
        result.remainingAvailableDrivers > 0
          ? 'Ride declined. Request remains available for other drivers.'
          : 'Ride declined.',
      data: result.ride,
    });
  } catch (err) {
    next(err);
  }
};

const updateRideStatus = async (req, res, next) => {
  try {
    const ride = await rideService.updateRideStatus({
      rideId: req.params.id,
      driverId: req.auth.id,
      status: req.body.status,
    });

    emitRideStatusUpdated(ride);

    res.status(200).json({
      success: true,
      message: `Ride marked as ${ride.status}.`,
      data: ride,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  bookRide,
  getUserRideHistory,
  cancelUserRide,
  getAvailableRides,
  getDriverRides,
  acceptRide,
  declineRide,
  updateRideStatus,
};
