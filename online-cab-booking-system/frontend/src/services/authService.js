import api from './api';

export const authService = {
  // User Auth
  async registerUser(payload) {
    const { data } = await api.post('/auth/user/register', payload);
    return data.data;
  },

  async requestUserRegisterOtp(payload) {
    const { data } = await api.post('/auth/user/register/request-otp', payload);
    return data.data;
  },

  async verifyUserRegisterOtp(payload) {
    const { data } = await api.post('/auth/user/register/verify-otp', payload);
    return data.data;
  },

  async loginUser(payload) {
    const { data } = await api.post('/auth/user/login', payload);
    return data.data;
  },

  async requestUserLoginOtp(payload) {
    const { data } = await api.post('/auth/user/login/request-otp', payload);
    return data.data;
  },

  async verifyUserLoginOtp(payload) {
    const { data } = await api.post('/auth/user/login/verify-otp', payload);
    return data.data;
  },

  async getUserProfile() {
    const { data } = await api.get('/auth/user/profile');
    return data.data;
  },

  // Driver Auth
  async registerDriver(payload) {
    const { data } = await api.post('/auth/driver/register', payload);
    return data.data;
  },

  async requestDriverRegisterOtp(payload) {
    const { data } = await api.post('/auth/driver/register/request-otp', payload);
    return data.data;
  },

  async verifyDriverRegisterOtp(payload) {
    const { data } = await api.post('/auth/driver/register/verify-otp', payload);
    return data.data;
  },

  async loginDriver(payload) {
    const { data } = await api.post('/auth/driver/login', payload);
    return data.data;
  },

  async requestDriverLoginOtp(payload) {
    const { data } = await api.post('/auth/driver/login/request-otp', payload);
    return data.data;
  },

  async verifyDriverLoginOtp(payload) {
    const { data } = await api.post('/auth/driver/login/verify-otp', payload);
    return data.data;
  },

  async getDriverProfile() {
    const { data } = await api.get('/auth/driver/profile');
    return data.data;
  },

  async updateDriverAvailability(isAvailable) {
    const { data } = await api.patch('/auth/driver/availability', { isAvailable });
    return data.data;
  },
};
