const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: `${API_BASE_URL}/auth/login`,
    REGISTER: `${API_BASE_URL}/auth/register`,
    FORGOT_PASSWORD: `${API_BASE_URL}/auth/forgot-password`,
    RESET_PASSWORD: `${API_BASE_URL}/auth/reset-password`,
    GET_ME: `${API_BASE_URL}/auth/me`
  },
  HOMESTAYS: {
    LIST: `${API_BASE_URL}/homestays`,
    DETAIL: (id: string | number) => `${API_BASE_URL}/homestays/${id}`,
    FAVORITE: (id: string | number) => `${API_BASE_URL}/homestays/${id}/favorite`
  },
  // THÊM CÁC ENDPOINTS MỚI
  BOOKINGS: {
  CREATE: `${API_BASE_URL}/bookings`,
  MY_BOOKINGS: `${API_BASE_URL}/bookings/my-bookings`,
  DETAIL: (id: string | number) => `${API_BASE_URL}/bookings/${id}`,
  CANCEL: (id: string | number) => `${API_BASE_URL}/bookings/${id}/cancel`,
  PAYMENT: (id: string | number) => `${API_BASE_URL}/bookings/${id}/payment`
},
  USERS: {
    PROFILE: `${API_BASE_URL}/users/profile`,
    CHANGE_PASSWORD: `${API_BASE_URL}/users/change-password`,
    FAVORITES: `${API_BASE_URL}/users/favorites`
  },
  ADMIN: {
    STATS: `${API_BASE_URL}/admin/stats`,
    USERS: `${API_BASE_URL}/admin/users`,
    HOMESTAYS: `${API_BASE_URL}/admin/homestays`,
    UPDATE_USER_STATUS: (id: number) => `${API_BASE_URL}/admin/users/${id}/status`,
    UPDATE_HOMESTAY_STATUS: (id: number) => `${API_BASE_URL}/admin/homestays/${id}/status`
  },
  HOST: {
    STATS: `${API_BASE_URL}/host/stats`,
    HOMESTAYS: `${API_BASE_URL}/host/homestays`,
    BOOKINGS: `${API_BASE_URL}/host/bookings`,
    CREATE_HOMESTAY: `${API_BASE_URL}/host/homestays`,
    UPDATE_BOOKING_STATUS: (id: number) => `${API_BASE_URL}/host/bookings/${id}/status`,
    // THÊM PAYMENT METHODS
  PAYMENT_METHODS: `${API_BASE_URL}/host/payment-methods`,
  PAYMENT_METHOD: (id: number) => `${API_BASE_URL}/host/payment-methods/${id}`,
  SET_PRIMARY_PAYMENT: (id: number) => `${API_BASE_URL}/host/payment-methods/${id}/set-primary`
  },
  // TRONG apiConfig.ts
PAYMENTS: {
  CONFIRM_MANUAL: `${API_BASE_URL}/payments/confirm-manual-payment`,
  GENERATE_VIETQR: (bookingId: string | number) => 
    `${API_BASE_URL}/payments/generate-vietqr/${bookingId}`,
  // THÊM ENDPOINT MỚI
  GET_HOST_PAYMENT_METHODS: (bookingId: string | number) =>
    `${API_BASE_URL}/payments/${bookingId}/host-payment-methods`
}};

export default API_BASE_URL;