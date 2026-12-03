import api from './api';

export const rideService = {
  // User ride operations
  async bookRide(payload) {
    const { data } = await api.post('/rides', payload);
    return data;
  },

  async getUserHistory() {
    const { data } = await api.get('/rides/user/history');
    return data.data;
  },

  async cancelRide(rideId) {
    const { data } = await api.patch(`/rides/${rideId}/cancel`);
    return data;
  },

  // Driver ride operations
  async getAvailableRides() {
    const { data } = await api.get('/rides/available');
    return data.data;
  },

  async getDriverHistory() {
    const { data } = await api.get('/rides/driver/history');
    return data.data;
  },

  async acceptRide(rideId) {
    const { data } = await api.patch(`/rides/${rideId}/accept`);
    return data;
  },

  async declineRide(rideId) {
    const { data } = await api.patch(`/rides/${rideId}/decline`);
    return data;
  },

  async updateRideStatus(rideId, status) {
    const { data } = await api.patch(`/rides/${rideId}/status`, { status });
    return data;
  },
};
