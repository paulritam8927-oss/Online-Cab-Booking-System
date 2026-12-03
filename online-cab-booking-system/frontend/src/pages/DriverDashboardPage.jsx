import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Car,
  CheckCircle2,
  Flag,
  History,
  MapPin,
  Phone,
  Play,
  Power,
  RefreshCw,
  User,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { authService } from '../services/authService';
import { rideService } from '../services/rideService';
import StatusBadge from '../components/StatusBadge';

const formatDateTime = (iso) => {
  if (!iso) return '—';
  return new Date(iso).toLocaleString([], {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
};

const DriverDashboardPage = () => {
  const { account, updateAccount, socket, socketConnected } = useAuth();
  const { showSuccess, showError, showInfo } = useToast();

  const [availableRides, setAvailableRides] = useState([]);
  const [driverRides, setDriverRides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [togglingAvailability, setTogglingAvailability] = useState(false);
  const [actionRideId, setActionRideId] = useState(null);

  const fetchDashboardData = useCallback(async () => {
    try {
      const [available, history] = await Promise.all([
        rideService.getAvailableRides(),
        rideService.getDriverHistory(),
      ]);
      setAvailableRides(available);
      setDriverRides(history);
    } catch (err) {
      showError(err.message);
    } finally {
      setLoading(false);
    }
  }, [showError]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  // Real-time Socket.IO event listeners for driver
  useEffect(() => {
    if (!socket) return undefined;

    const handleNewRequest = (ride) => {
      if (!ride?.id) return;
      setAvailableRides((prev) => {
        if (prev.some((r) => r.id === ride.id)) return prev;
        return [ride, ...prev];
      });
      showInfo(`New ride request: ${ride.pickupLocation} → ${ride.destinationLocation}`);
    };

    const handleRideUnavailable = ({ rideId }) => {
      setAvailableRides((prev) => prev.filter((r) => r.id !== rideId));
    };

    const handleRideCancelled = ({ rideId }) => {
      setAvailableRides((prev) => prev.filter((r) => r.id !== rideId));
      showInfo('A pending ride request was cancelled by the passenger.');
    };

    const handleRemovedForDriver = ({ rideId }) => {
      setAvailableRides((prev) => prev.filter((r) => r.id !== rideId));
    };

    const handleStatusUpdated = (updatedRide) => {
      if (!updatedRide?.id) return;
      setDriverRides((prev) => {
        const exists = prev.some((r) => r.id === updatedRide.id);
        if (exists) {
          return prev.map((r) => (r.id === updatedRide.id ? updatedRide : r));
        }
        return [updatedRide, ...prev];
      });
    };

    socket.on('ride:new_request', handleNewRequest);
    socket.on('ride:unavailable', handleRideUnavailable);
    socket.on('ride:cancelled', handleRideCancelled);
    socket.on('ride:removed_for_driver', handleRemovedForDriver);
    socket.on('ride:status_updated', handleStatusUpdated);

    return () => {
      socket.off('ride:new_request', handleNewRequest);
      socket.off('ride:unavailable', handleRideUnavailable);
      socket.off('ride:cancelled', handleRideCancelled);
      socket.off('ride:removed_for_driver', handleRemovedForDriver);
      socket.off('ride:status_updated', handleStatusUpdated);
    };
  }, [socket, showInfo]);

  const currentRide = useMemo(
    () => driverRides.find((r) => ['Accepted', 'Started'].includes(r.status)) || null,
    [driverRides]
  );

  const completedRides = useMemo(
    () => driverRides.filter((r) => r.status === 'Completed'),
    [driverRides]
  );

  const handleToggleAvailability = async () => {
    setTogglingAvailability(true);
    try {
      const nextAvailability = !account?.isAvailable;
      const updatedDriver = await authService.updateDriverAvailability(nextAvailability);
      updateAccount(updatedDriver);
      showSuccess(
        `You are now ${updatedDriver.isAvailable ? 'Online (accepting rides)' : 'Offline'}.`
      );
      const available = await rideService.getAvailableRides();
      setAvailableRides(available);
    } catch (err) {
      showError(err.message);
    } finally {
      setTogglingAvailability(false);
    }
  };

  const handleAcceptRide = async (rideId) => {
    setActionRideId(rideId);
    try {
      const res = await rideService.acceptRide(rideId);
      setAvailableRides((prev) => prev.filter((r) => r.id !== rideId));
      setDriverRides((prev) => [res.data, ...prev.filter((r) => r.id !== rideId)]);
      showSuccess(res.message || 'Ride accepted!');
    } catch (err) {
      showError(err.message);
      fetchDashboardData();
    } finally {
      setActionRideId(null);
    }
  };

  const handleDeclineRide = async (rideId) => {
    setActionRideId(rideId);
    try {
      const res = await rideService.declineRide(rideId);
      setAvailableRides((prev) => prev.filter((r) => r.id !== rideId));
      showInfo(res.message || 'Ride declined.');
    } catch (err) {
      showError(err.message);
      fetchDashboardData();
    } finally {
      setActionRideId(null);
    }
  };

  const handleUpdateRideStatus = async (rideId, nextStatus) => {
    setActionRideId(rideId);
    try {
      const res = await rideService.updateRideStatus(rideId, nextStatus);
      setDriverRides((prev) => prev.map((r) => (r.id === rideId ? res.data : r)));
      showSuccess(res.message || `Ride marked as ${nextStatus}.`);
    } catch (err) {
      showError(err.message);
    } finally {
      setActionRideId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Driver Welcome & Availability Header */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-widest text-amber-400">
            Driver Partner Dashboard
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold">Welcome, {account?.name}</h1>
          <div className="flex flex-wrap items-center gap-3 text-sm text-slate-300 pt-1">
            <span className="inline-flex items-center gap-1.5 bg-slate-800 px-3 py-1 rounded-lg border border-slate-700">
              <Car className="w-4 h-4 text-amber-400" />
              {account?.vehicle?.vehicleType} •{' '}
              <strong className="text-white">{account?.vehicle?.vehicleNumber}</strong>
            </span>
            <span className="text-slate-400">{account?.phone}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span
            className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold border ${
              socketConnected
                ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                : 'bg-amber-500/15 border-amber-500/30 text-amber-300'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                socketConnected ? 'bg-emerald-400' : 'bg-amber-400 animate-pulse'
              }`}
            />
            {socketConnected ? 'Dispatch Connected' : 'Connecting...'}
          </span>

          <button
            type="button"
            onClick={handleToggleAvailability}
            disabled={togglingAvailability}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-colors ${
              account?.isAvailable
                ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                : 'bg-slate-700 hover:bg-slate-600 text-slate-200'
            }`}
          >
            <Power className="w-4 h-4" />
            {account?.isAvailable ? 'Online • Available' : 'Offline • Unavailable'}
          </button>

          <button
            type="button"
            onClick={fetchDashboardData}
            className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
            title="Refresh requests"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Current Ride Information */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Current Active Ride</h2>
            <p className="text-xs text-slate-500">
              Manage your accepted or in-progress passenger trip
            </p>
          </div>
          {currentRide && <StatusBadge status={currentRide.status} />}
        </div>

        {!currentRide ? (
          <div className="p-6 rounded-xl bg-slate-50 border border-dashed border-slate-200 text-center">
            <p className="text-sm font-medium text-slate-600">No active ride right now</p>
            <p className="text-xs text-slate-400 mt-1">
              Accept a request from the Available Ride Requests feed below to start a trip.
            </p>
          </div>
        ) : (
          <div className="p-5 rounded-xl bg-slate-900 text-white space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wider text-amber-400 font-semibold">
                    Passenger
                  </p>
                  <p className="text-lg font-bold">{currentRide.user?.name}</p>
                  <p className="text-xs text-slate-300 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-amber-400" />
                    {currentRide.user?.phone}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                {currentRide.status === 'Accepted' && (
                  <button
                    type="button"
                    onClick={() => handleUpdateRideStatus(currentRide.id, 'Started')}
                    disabled={actionRideId === currentRide.id}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm transition-colors disabled:opacity-60"
                  >
                    <Play className="w-4 h-4" />
                    {actionRideId === currentRide.id ? 'Updating...' : 'Start Ride'}
                  </button>
                )}

                {currentRide.status === 'Started' && (
                  <button
                    type="button"
                    onClick={() => handleUpdateRideStatus(currentRide.id, 'Completed')}
                    disabled={actionRideId === currentRide.id}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm transition-colors disabled:opacity-60"
                  >
                    <Flag className="w-4 h-4" />
                    {actionRideId === currentRide.id ? 'Completing...' : 'Complete Ride'}
                  </button>
                )}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4 pt-3 border-t border-slate-800">
              <div>
                <p className="text-xs text-slate-400">Pickup Location</p>
                <p className="text-sm font-semibold text-white mt-0.5">
                  {currentRide.pickupLocation}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Destination Location</p>
                <p className="text-sm font-semibold text-white mt-0.5">
                  {currentRide.destinationLocation}
                </p>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Available Ride Requests */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
        <div className="flex items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Available Ride Requests</h2>
            <p className="text-xs text-slate-500">
              Incoming real-time requests waiting for a driver
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
            {availableRides.length} Open
          </span>
        </div>

        {!account?.isAvailable ? (
          <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 text-center text-sm text-slate-600">
            You are currently <strong>Offline</strong>. Switch your status to{' '}
            <strong>Online</strong> above to receive and accept ride requests.
          </div>
        ) : loading ? (
          <div className="py-10 flex justify-center">
            <div className="w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : availableRides.length === 0 ? (
          <div className="py-10 text-center border-2 border-dashed border-slate-200 rounded-xl">
            <Car className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-medium text-slate-600">No pending ride requests right now</p>
            <p className="text-xs text-slate-400 mt-1">
              New bookings from passengers will appear here automatically.
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {availableRides.map((ride) => (
              <div
                key={ride.id}
                className="p-5 rounded-2xl border border-slate-200 bg-slate-50/70 hover:border-amber-300 transition-colors flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="w-8 h-8 rounded-lg bg-slate-900 text-amber-400 flex items-center justify-center text-xs font-bold">
                        {ride.user?.name?.charAt(0)?.toUpperCase() || 'U'}
                      </span>
                      <div>
                        <p className="text-sm font-bold text-slate-900">{ride.user?.name}</p>
                        <p className="text-xs text-slate-500">{ride.user?.phone}</p>
                      </div>
                    </div>
                    <StatusBadge status={ride.status} />
                  </div>

                  <div className="space-y-2 pt-1">
                    <div className="flex items-start gap-2 text-sm">
                      <MapPin className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="text-xs text-slate-400 block">Pickup</span>
                        <span className="font-semibold text-slate-900">{ride.pickupLocation}</span>
                      </div>
                    </div>
                    <div className="flex items-start gap-2 text-sm">
                      <MapPin className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="text-xs text-slate-400 block">Destination</span>
                        <span className="font-semibold text-slate-900">
                          {ride.destinationLocation}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-3">
                  <span className="text-[11px] text-slate-400">
                    {formatDateTime(ride.createdAt)}
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleDeclineRide(ride.id)}
                      disabled={actionRideId === ride.id}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-rose-50 text-rose-600 border border-slate-300 hover:border-rose-300 text-xs font-semibold transition-colors disabled:opacity-50"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      Decline Ride
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAcceptRide(ride.id)}
                      disabled={actionRideId === ride.id || Boolean(currentRide)}
                      title={
                        currentRide
                          ? 'Complete your active ride before accepting another'
                          : 'Accept this ride'
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors disabled:opacity-50"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Accept Ride
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Completed Ride History */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
        <div className="flex items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <History className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Completed Ride History</h2>
              <p className="text-xs text-slate-500">Trips you have successfully completed</p>
            </div>
          </div>
          <span className="text-xs font-semibold text-slate-500">
            {completedRides.length} completed
          </span>
        </div>

        {completedRides.length === 0 ? (
          <p className="text-sm text-slate-500 py-6 text-center">
            No completed trips yet. Your completed rides will appear here.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                  <th className="py-3 pr-4 font-semibold">Passenger</th>
                  <th className="py-3 px-4 font-semibold">Route</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 pl-4 font-semibold">Completed At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {completedRides.map((ride) => (
                  <tr key={ride.id} className="hover:bg-slate-50/80">
                    <td className="py-3.5 pr-4">
                      <p className="font-semibold text-slate-900">{ride.user?.name}</p>
                      <p className="text-xs text-slate-500">{ride.user?.phone}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-medium text-slate-800">{ride.pickupLocation}</p>
                      <p className="text-xs text-slate-500">to {ride.destinationLocation}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={ride.status} />
                    </td>
                    <td className="py-3.5 pl-4 text-xs text-slate-500 whitespace-nowrap">
                      {formatDateTime(ride.completedAt || ride.updatedAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export default DriverDashboardPage;
