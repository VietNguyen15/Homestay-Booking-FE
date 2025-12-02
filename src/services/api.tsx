import { API_ENDPOINTS } from '../config/api';
import API_BASE_URL from '../config/api'; // Hoặc import từ nơi bạn định nghĩa


interface ApiResponse {
  success: boolean;
  message?: string;
  data?: any;
}

class ApiService {
  private token: string | null;

  constructor() {
    this.token = localStorage.getItem('token');
  }

  setToken(token: string) {
    this.token = token;
    localStorage.setItem('token', token);
  }

  removeToken() {
    this.token = null;
    localStorage.removeItem('token');
  }

  isAuthenticated(): boolean {
    return !!this.token;
  }

  getToken(): string | null {
    return this.token;
  }

  private async request(url: string, options: RequestInit = {}): Promise<ApiResponse> {
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    if (this.token) {
      config.headers = {
        ...config.headers,
        'Authorization': `Bearer ${this.token}`,
      };
    }

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Something went wrong');
      }

      return data;
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // Auth services
  async login(credentials: { email: string; password: string }): Promise<ApiResponse> {
    return this.request(API_ENDPOINTS.AUTH.LOGIN, {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  }

  async register(userData: { 
    username: string; 
    email: string; 
    password: string; 
    full_name: string; 
    phone: string;
  }): Promise<ApiResponse> {
    return this.request(API_ENDPOINTS.AUTH.REGISTER, {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async getCurrentUser(): Promise<ApiResponse> {
    return this.request(API_ENDPOINTS.AUTH.GET_ME);
  }

  async forgotPassword(email: string): Promise<ApiResponse> {
    return this.request(API_ENDPOINTS.AUTH.FORGOT_PASSWORD, {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }

  // Homestay services
  async getHomestays(filters: any = {}): Promise<ApiResponse> {
    const queryParams = new URLSearchParams();
    
    Object.keys(filters).forEach(key => {
      if (filters[key] !== undefined && filters[key] !== null && filters[key] !== '') {
        queryParams.append(key, filters[key].toString());
      }
    });
    
    const url = `${API_ENDPOINTS.HOMESTAYS.LIST}?${queryParams.toString()}`;
    return this.request(url);
  }

  async getHomestayDetail(id: string | number): Promise<ApiResponse> {
    return this.request(API_ENDPOINTS.HOMESTAYS.DETAIL(id));
  }

  async toggleFavorite(homestayId: string | number): Promise<ApiResponse> {
    return this.request(API_ENDPOINTS.HOMESTAYS.FAVORITE(homestayId), {
      method: 'POST',
    });
  }

 // Admin services
// Sửa method getAdminStats
async getAdminStats(): Promise<ApiResponse> {
  try {
    const response = await this.request(API_ENDPOINTS.ADMIN.STATS);
    console.log('Admin stats response:', response); // Debug log
    return response;
  } catch (error) {
    console.error('Get admin stats error:', error);
    throw error;
  }
}

// Sửa method getAdminUsers
async getAdminUsers(filters: any = {}): Promise<ApiResponse> {
  try {
    const queryParams = new URLSearchParams(filters).toString();
    const url = `${API_ENDPOINTS.ADMIN.USERS}?${queryParams}`;
    const response = await this.request(url);
    console.log('Admin users response:', response); // Debug log
    return response;
  } catch (error) {
    console.error('Get admin users error:', error);
    throw error;
  }
}

// Sửa method getAdminHomestays
async getAdminHomestays(filters: any = {}): Promise<ApiResponse> {
  try {
    const queryParams = new URLSearchParams(filters).toString();
    const url = `${API_ENDPOINTS.ADMIN.HOMESTAYS}?${queryParams}`;
    const response = await this.request(url);
    console.log('Admin homestays response:', response); // Debug log
    return response;
  } catch (error) {
    console.error('Get admin homestays error:', error);
    throw error;
  }
}

async updateUserStatus(userId: number, isActive: boolean): Promise<ApiResponse> {
  return this.request(API_ENDPOINTS.ADMIN.UPDATE_USER_STATUS(userId), {
    method: 'PATCH',
    body: JSON.stringify({ is_active: isActive }),
  });
}

async updateHomestayStatus(homestayId: number, isAvailable: boolean): Promise<ApiResponse> {
  return this.request(API_ENDPOINTS.ADMIN.UPDATE_HOMESTAY_STATUS(homestayId), {
    method: 'PATCH',
    body: JSON.stringify({ is_available: isAvailable }),
  });
}



// Host services
// Host services - UPDATED
async getHostStats(): Promise<ApiResponse> {
  try {
    const response = await this.request(API_ENDPOINTS.HOST.STATS);
    console.log('Host stats response:', response);
    return response;
  } catch (error) {
    console.error('Get host stats error:', error);
    throw error;
  }
}

async getHostHomestays(filters: any = {}): Promise<ApiResponse> {
  try {
    const queryParams = new URLSearchParams(filters).toString();
    const url = `${API_ENDPOINTS.HOST.HOMESTAYS}?${queryParams}`;
    const response = await this.request(url);
    console.log('Host homestays response:', response);
    return response;
  } catch (error) {
    console.error('Get host homestays error:', error);
    throw error;
  }
}

async getHostBookings(filters: any = {}): Promise<ApiResponse> {
  try {
    const queryParams = new URLSearchParams(filters).toString();
    const url = `${API_ENDPOINTS.HOST.BOOKINGS}?${queryParams}`;
    const response = await this.request(url);
    console.log('Host bookings response:', response);
    return response;
  } catch (error) {
    console.error('Get host bookings error:', error);
    throw error;
  }
}

// Host services - NEW METHODS
async updateHomestay(homestayId: number, homestayData: any): Promise<ApiResponse> {
  return this.request(`${API_ENDPOINTS.HOST.HOMESTAYS}/${homestayId}`, {
    method: 'PUT',
    body: JSON.stringify(homestayData),
  });
}

async deleteHomestay(homestayId: number): Promise<ApiResponse> {
  return this.request(`${API_ENDPOINTS.HOST.HOMESTAYS}/${homestayId}`, {
    method: 'DELETE',
  });
}

async createHomestay(homestayData: any): Promise<ApiResponse> {
  try {
    const response = await this.request(API_ENDPOINTS.HOST.CREATE_HOMESTAY, {
      method: 'POST',
      body: JSON.stringify(homestayData),
    });
    console.log('Create homestay response:', response);
    return response;
  } catch (error) {
    console.error('Create homestay error:', error);
    throw error;
  }
}

async updateBookingStatus(bookingId: number, status: string): Promise<ApiResponse> {
  try {
    const response = await this.request(API_ENDPOINTS.HOST.UPDATE_BOOKING_STATUS(bookingId), {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    console.log('Update booking status response:', response);
    return response;
  } catch (error) {
    console.error('Update booking status error:', error);
    throw error;
  }
}

async createBooking(bookingData: any): Promise<ApiResponse> {
  return this.request(API_ENDPOINTS.BOOKINGS.CREATE, {
    method: 'POST',
    body: JSON.stringify(bookingData),
  });
}



async getUserProfile(): Promise<ApiResponse> {
  return this.request(API_ENDPOINTS.USERS.PROFILE);
}

async updateUserProfile(userData: any): Promise<ApiResponse> {
  return this.request(API_ENDPOINTS.USERS.PROFILE, {
    method: 'PUT',
    body: JSON.stringify(userData),
  });
}

async changePassword(passwordData: any): Promise<ApiResponse> {
  return this.request(API_ENDPOINTS.USERS.CHANGE_PASSWORD, {
    method: 'PUT',
    body: JSON.stringify(passwordData),
  });
}

async getUserFavorites(filters: any = {}): Promise<ApiResponse> {
  const queryParams = new URLSearchParams(filters).toString();
  const url = `${API_ENDPOINTS.USERS.FAVORITES}?${queryParams}`;
  return this.request(url);
}

async getUserBookings(filters: any = {}): Promise<ApiResponse> {
  const queryParams = new URLSearchParams(filters).toString();
  const url = `${API_ENDPOINTS.BOOKINGS.MY_BOOKINGS}?${queryParams}`;
  return this.request(url);
}

async cancelBooking(bookingId: number): Promise<ApiResponse> {
  return this.request(`${API_ENDPOINTS.BOOKINGS.CANCEL(bookingId)}`, {
    method: 'PATCH'
  });
}

async updatePaymentStatus(bookingId: number, paymentStatus: string): Promise<ApiResponse> {
  return this.request(`${API_ENDPOINTS.BOOKINGS.DETAIL(bookingId)}/payment`, {
    method: 'PATCH',
    body: JSON.stringify({ payment_status: paymentStatus })
  });
}



async getHostPaymentMethods(): Promise<ApiResponse> {
  return this.request(`${API_ENDPOINTS.HOST.PAYMENT_METHODS}`);
}

async createHostPaymentMethod(paymentData: any): Promise<ApiResponse> {
  return this.request(`${API_ENDPOINTS.HOST.PAYMENT_METHODS}`, {
    method: 'POST',
    body: JSON.stringify(paymentData),
  });
}

async updateHostPaymentMethod(methodId: number, paymentData: any): Promise<ApiResponse> {
  return this.request(`${API_ENDPOINTS.HOST.PAYMENT_METHODS}/${methodId}`, {
    method: 'PUT',
    body: JSON.stringify(paymentData),
  });
}

async deleteHostPaymentMethod(methodId: number): Promise<ApiResponse> {
  return this.request(`${API_ENDPOINTS.HOST.PAYMENT_METHODS}/${methodId}`, {
    method: 'DELETE',
  });
}

async getHostPaymentMethodsByBooking(bookingId: number): Promise<ApiResponse> {
  try {
    const response = await this.request(`${API_BASE_URL}/payments/${bookingId}/host-payment-methods`);
    console.log('Host payment methods by booking response:', response);
    return response;
  } catch (error) {
    console.error('Get host payment methods by booking error:', error);
    throw error;
  }
}

async getBookingDetail(bookingId: number): Promise<ApiResponse> {
  try {
    const response = await this.request(`${API_BASE_URL}/bookings/${bookingId}`);
    console.log('Booking detail response:', response);
    return response;
  } catch (error) {
    console.error('Get booking detail error:', error);
    throw error;
  }
}

async setPrimaryPaymentMethod(methodId: number): Promise<ApiResponse> {
  return this.request(`${API_ENDPOINTS.HOST.PAYMENT_METHODS}/${methodId}/set-primary`, {
    method: 'PATCH',
  });
}
async generateVietQRCode(bookingId: number): Promise<ApiResponse> {
    try {
      console.log('🔄 Generating VietQR for booking:', bookingId);
      const response = await this.request(`${API_BASE_URL}/payments/generate-vietqr/${bookingId}`, {
        method: 'GET'
      });
      console.log('✅ VietQR response:', response);
      return response;
    } catch (error) {
      console.error('❌ Generate VietQR error:', error);
      throw error;
    }
  }

  async confirmManualPayment(
    bookingId: number, 
    transactionId: string, 
    paymentProof: string = ''
  ): Promise<ApiResponse> {
    try {
      console.log('🔄 Confirming manual payment for booking:', bookingId);
      const response = await this.request(`${API_BASE_URL}/payments/confirm-manual-payment`, {
        method: 'POST',
        body: JSON.stringify({
          booking_id: bookingId,
          transaction_id: transactionId,
          payment_proof: paymentProof
        })
      });
      console.log('✅ Manual payment confirmation response:', response);
      return response;
    } catch (error) {
      console.error('❌ Confirm manual payment error:', error);
      throw error;
    }
  }



  // Thêm method để check role
  getUserRole(): string {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user).role : '';
  }

  isAdmin(): boolean {
    return this.getUserRole() === 'admin';
  }

  isHost(): boolean {
    const role = this.getUserRole();
    return role === 'host' || role === 'admin';
  }
}



export const apiService = new ApiService();