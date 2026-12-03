import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Car,
  Clock,
  History,
  MapPin,
  Navigation,
  Phone,
  RefreshCw,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { rideService } from '../services/rideService';
import StatusBadge from '../components/StatusBadge';
import RideStepper from '../components/RideStepper';

const formatDateTime = (iso) => {
  if (!iso) return '—';
  return new Date(iso).toLocaleString([], {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
};

const UserDashboardPage = () => {
  const { account, socket, socketConnected } = useAuth();
  const { showSuccess, showError, showInfo, showWarning } = useToast();

  const [rides, setRides] = useState([]);
  const [loadingRides, setLoadingRides] = useState(true);
  const [pickupLocation, setPickupLocation] = useState('');
  const [destinationLocation, setDestinationLocation] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);
  const [cancellingId, setCancellingId] = useState(null);
  const [formError, setFormError] = useState('');
  const [declineNotice, setDeclineNotice] = useState('');

  const fetchRides = useCallback(async () => {
    try {
      const data = await rideService.getUserHistory();
      setRides(data);
    } catch (err) {
      showError(err.message);
    } finally {
      setLoadingRides(false);
    }
  }, [showError]);

  useEffect(() => {
    fetchRides();
  }, [fetchRides]);

  const upsertRide = useCallback((updatedRide) => {
    if (!updatedRide?.id) return;
    setRides((prev) => {
      const exists = prev.some((r) => r.id === updatedRide.id);
      if (exists) {
        return prev.map((r) => (r.id === updatedRide.id ? updatedRide : r));
      }
      return [updatedRide, ...prev];
    });
  }, []);

  // Real-time Socket.IO event listeners
  useEffect(() => {
    if (!socket) return undefined;

    const handleRideAccepted = (ride) => {
      upsertRide(ride);
      setDeclineNotice('');
      showSuccess(
        `Driver ${ride.driver?.name || ''} accepted your ride! (${
          ride.driver?.vehicle?.vehicleType || 'Cab'
        } • ${ride.driver?.vehicle?.vehicleNumber || ''})`
      );
    };

    const handleRideDeclined = ({ ride, driverName, remainingAvailableDrivers }) => {
      upsertRide(ride);
      if (ride.status === 'Declined' || remainingAvailableDrivers === 0) {
        const msg = `Driver ${driverName} declined. No other available drivers right now.`;
        setDeclineNotice(msg);
        showWarning(msg);
      } else {
        const msg = `Driver ${driverName} declined your request. Still searching for another available driver...`;
        setDeclineNotice(msg);
        showInfo(msg);
      }
    };

    const handleStatusUpdated = (ride) => {
      upsertRide(ride);
      if (ride.status === 'Started') {
        showInfo('Your ride has started! Enjoy your trip.');
      } else if (ride.status === 'Completed') {
        setDeclineNotice('');
        showSuccess('Your ride is completed. Thank you for using Online Cab Booking System!');
      }
    };

    socket.on('ride:accepted', handleRideAccepted);
    socket.on('ride:declined', handleRideDeclined);
    socket.on('ride:status_updated', handleStatusUpdated);

    return () => {
      socket.off('ride:accepted', handleRideAccepted);
      socket.off('ride:declined', handleRideDeclined);
      socket.off('ride:status_updated', handleStatusUpdated);
    };
  }, [socket, upsertRide, showSuccess, showInfo, showWarning]);

  const activeRide = useMemo(
    () => rides.find((r) => ['Pending', 'Accepted', 'Started'].includes(r.status)) || null,
    [rides]
  );

  // Show most recent ride in the status panel (active first, or latest Declined/Completed/Cancelled)
  const spotlightRide = useMemo(() => activeRide || rides[0] || null, [activeRide, rides]);

  const pastRides = useMemo(
    () => rides.filter((r) => !['Pending', 'Accepted', 'Started'].includes(r.status)),
    [rides]
  );

  const handleBookRide = async (e) => {
    e.preventDefault();
    setFormError('');
    setDeclineNotice('');
    setBookingLoading(true);
    try {
      const res = await rideService.bookRide({
        pickupLocation,
        destinationLocation,
      });
      upsertRide(res.data);
      setPickupLocation('');
      setDestinationLocation('');
      showSuccess(res.message || 'Ride booked! Waiting for a driver.');
    } catch (err) {
      setFormError(err.message);
      showError(err.message);
    } finally {
      setBookingLoading(false);
    }
  };

  const handleCancelRide = async (rideId) => {
    setCancellingId(rideId);
    try {
      const res = await rideService.cancelRide(rideId);
      upsertRide(res.data);
      setDeclineNotice('');
      showInfo(res.message || 'Ride cancelled.');
    } catch (err) {
      showError(err.message);
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Welcome Banner */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-amber-400">
            Rider Dashboard
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold mt-1">
            Welcome, {account?.name}
          </h1>
          <p className="text-slate-300 text-sm mt-1">
            {account?.email} • {account?.phone}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border ${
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
            {socketConnected ? 'Live Updates Active' : 'Connecting Live Socket...'}
          </span>
          <button
            type="button"
            onClick={fetchRides}
            className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
            title="Refresh rides"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Grid: Book a Ride + Booking Status & Driver Info */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Book a Ride Form */}
        <section className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <div className="flex items-center gap-2.5 mb-5">
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
              <Navigation className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Book a Ride</h2>
              <p className="text-xs text-slate-500">Enter pickup &amp; destination locations</p>
            </div>
          </div>

          {formError && (
            <div className="mb-4 flex items-start gap-2.5 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{formError}</span>
            </div>
          )}

          {activeRide && (
            <div className="mb-4 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs leading-relaxed">
              You currently have an active <strong>{activeRide.status}</strong> ride. Complete or
              cancel it before requesting a new cab.
            </div>
          )}

          <form onSubmit={handleBookRide} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Pickup Location
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-emerald-600 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  value={pickupLocation}
                  onChange={(e) => {
                    setPickupLocation(e.target.value);
                    setFormError('');
                  }}
                  required
                  disabled={Boolean(activeRide)}
                  placeholder="e.g., Central Railway Station"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500 disabled:bg-slate-100 disabled:text-slate-500 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Destination Location
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-amber-600 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  value={destinationLocation}
                  onChange={(e) => {
                    setDestinationLocation(e.target.value);
                    setFormError('');
                  }}
                  required
                  disabled={Boolean(activeRide)}
                  placeholder="e.g., International Airport Terminal 2"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500 disabled:bg-slate-100 disabled:text-slate-500 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={bookingLoading || Boolean(activeRide)}
              className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 disabled:cursor-not-allowed text-slate-950 font-bold text-sm transition-colors shadow-sm"
            >
              {bookingLoading ? 'Sending Request...' : 'Book Ride'}
            </button>
          </form>
        </section>

        {/* Booking Status & Driver Info */}
        <section className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-3 mb-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Live Booking Status</h2>
                <p className="text-xs text-slate-500">
                  Real-time driver acceptance and trip status updates
                </p>
              </div>
              {spotlightRide && <StatusBadge status={spotlightRide.status} />}
            </div>

            {loadingRides ? (
              <div className="py-12 flex justify-center">
                <div className="w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : !spotlightRide ? (
              <div className="py-10 text-center border-2 border-dashed border-slate-200 rounded-xl">
                <Car className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                <p className="text-sm font-medium text-slate-600">No ride bookings yet</p>
                <p className="text-xs text-slate-400 mt-1">
                  Enter a pickup and destination to book your first cab.
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                <RideStepper status={spotlightRide.status} />

                {/* Decline feedback banner when driver(s) declined */}
                {(declineNotice || (spotlightRide.status === 'Pending' && spotlightRide.declineCount > 0)) && (
                  <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-medium">
                    {declineNotice ||
                      `${spotlightRide.declineCount} driver(s) declined so far. Your request remains open for other available drivers.`}
                  </div>
                )}

                {/* Route Details */}
                <div className="grid sm:grid-cols-2 gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div>
                    <p className="text-[11px] uppercase tracking-wider font-semibold text-slate-400">
                      Pickup
                    </p>
                    <p className="text-sm font-semibold text-slate-900 mt-0.5">
                      {spotlightRide.pickupLocation}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-wider font-semibold text-slate-400">
                      Destination
                    </p>
                    <p className="text-sm font-semibold text-slate-900 mt-0.5">
                      {spotlightRide.destinationLocation}
                    </p>
                  </div>
                </div>

                {/* Driver Information */}
                {spotlightRide.driver ? (
                  <div className="p-4 rounded-xl bg-slate-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <div className="w-11 h-11 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
                        <UserCheck className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-[11px] uppercase tracking-wider text-amber-400 font-semibold">
                          Assigned Driver
                        </p>
                        <p className="text-base font-bold">{spotlightRide.driver.name}</p>
                        <p className="text-xs text-slate-300 flex items-center gap-1.5 mt-0.5">
                          <Phone className="w-3.5 h-3.5 text-amber-400" />
                          {spotlightRide.driver.phone}
                        </p>
                      </div>
                    </div>

                    {spotlightRide.driver.vehicle && (
                      <div className="sm:text-right bg-slate-800 px-4 py-2.5 rounded-xl border border-slate-700">
                        <p className="text-xs text-slate-400">
                          {spotlightRide.driver.vehicle.vehicleType}
                        </p>
                        <p className="text-sm font-bold tracking-wider text-amber-300">
                          {spotlightRide.driver.vehicle.vehicleNumber}
                        </p>
                      </div>
                    )}
                  </div>
                ) : spotlightRide.status === 'Pending' ? (
                  <div className="p-4 rounded-xl bg-sky-50 border border-sky-200 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <Clock className="w-5 h-5 text-sky-600 animate-spin" />
                      <div>
                        <p className="text-sm font-semibold text-sky-900">
                          Waiting for an available driver...
                        </p>
                        <p className="text-xs text-sky-700">
                          Your request is live. You will be notified as soon as a driver accepts.
                        </p>
                      </div>
                    </div>
                  </div>
                ) : null}

                {/* Cancel button ONLY when Pending */}
                {spotlightRide.status === 'Pending' && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => handleCancelRide(spotlightRide.id)}
                      disabled={cancellingId === spotlightRide.id}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-sm font-semibold transition-colors disabled:opacity-60"
                    >
                      <XCircle className="w-4 h-4" />
                      {cancellingId === spotlightRide.id ? 'Cancelling...' : 'Cancel Ride'}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Ride History */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
        <div className="flex items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
              <History className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Ride History</h2>
              <p className="text-xs text-slate-500">All previous completed, cancelled, or declined rides</p>
            </div>
          </div>
          <span className="text-xs font-semibold text-slate-500">
            {pastRides.length} past {pastRides.length === 1 ? 'trip' : 'trips'}
          </span>
        </div>

        {pastRides.length === 0 ? (
          <p className="text-sm text-slate-500 py-6 text-center">
            No completed or past rides to display yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                  <th className="py-3 pr-4 font-semibold">Route</th>
                  <th className="py-3 px-4 font-semibold">Driver &amp; Vehicle</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 pl-4 font-semibold">Booked At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {pastRides.map((ride) => (
                  <tr key={ride.id} className="hover:bg-slate-50/80">
                    <td className="py-3.5 pr-4">
                      <p className="font-semibold text-slate-900">{ride.pickupLocation}</p>
                      <p className="text-xs text-slate-500">to {ride.destinationLocation}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      {ride.driver ? (
                        <div>
                          <p className="font-medium text-slate-800">{ride.driver.name}</p>
                          <p className="text-xs text-slate-500">
                            {ride.driver.vehicle
                              ? `${ride.driver.vehicle.vehicleType} • ${ride.driver.vehicle.vehicleNumber}`
                              : ride.driver.phone}
                          </p>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">No driver assigned</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={ride.status} />
                    </td>
                    <td className="py-3.5 pl-4 text-xs text-slate-500 whitespace-nowrap">
                      {formatDateTime(ride.createdAt)}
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

export default UserDashboardPage;
